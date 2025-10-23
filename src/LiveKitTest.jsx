import React, { useEffect, useRef, useState } from "react";
import { Room, RoomEvent, ParticipantEvent, Track } from "livekit-client";

const LiveKitTest = ({ token, roomName }) => {
  const localVideoRef = useRef(null);
  const [remoteTracks, setRemoteTracks] = useState([]);

  useEffect(() => {
    const room = new Room();

    const joinRoom = async () => {
      try {
        console.log("Connecting to room...");
        await room.connect("ws://skillvsme.hayatsoftwares.com:7880", token);
        console.log("Connected to:", room.name);

        // Enable local camera and mic
        await room.localParticipant.setCameraEnabled(true);
        await room.localParticipant.setMicrophoneEnabled(true);

        // Attach local video
        room.localParticipant.videoTracks?.forEach((pub) => {
          if (pub.track && localVideoRef.current) {
            const element = pub.track.attach();
            localVideoRef.current.appendChild(element);
          }
        });

        // Helper to attach all current tracks for a participant
        const attachExistingTracks = (participant) => {
  // Defensive: skip if maps are not ready yet
  const videoTracks = participant.videoTracks ? Array.from(participant.videoTracks.values()) : [];
  const audioTracks = participant.audioTracks ? Array.from(participant.audioTracks.values()) : [];

  const allPubs = [...videoTracks, ...audioTracks];

  allPubs.forEach((pub) => {
    if (pub.track && pub.track.kind === Track.Kind.Video) {
      console.log("Attaching existing track:", pub.track.sid);
      setRemoteTracks((prev) => [
        ...prev.filter((t) => t.sid !== pub.track.sid),
        pub.track,
      ]);
    }

    // Optional: Listen for future subscriptions in case the track isn't ready yet
    pub.on("subscribed", (track) => {
      if (track.kind === Track.Kind.Video) {
        console.log("Subscribed to track later:", track.sid);
        setRemoteTracks((prev) => [
          ...prev.filter((t) => t.sid !== track.sid),
          track,
        ]);
      }
    });
  });
};


        // Handle when new participants join
        const handleParticipantConnected = (participant) => {
          console.log("Participant connected:", participant.identity);

          // Attach already published tracks of this participant
          attachExistingTracks(participant);

          // Listen for future subscriptions
          participant.on(ParticipantEvent.TrackSubscribed, (track) => {
            console.log("Track subscribed:", track.kind);
            if (track.kind === Track.Kind.Video) {
              setRemoteTracks((prev) => [
                ...prev.filter((t) => t.sid !== track.sid),
                track,
              ]);
            }
          });

          participant.on(ParticipantEvent.TrackUnsubscribed, (track) => {
            setRemoteTracks((prev) => prev.filter((t) => t.sid !== track.sid));
          });
        };

        // Attach for all existing participants
        room.participants?.forEach(handleParticipantConnected);

        // New participants joining later
        room.on(RoomEvent.ParticipantConnected, handleParticipantConnected);

        // When participants leave
        room.on(RoomEvent.ParticipantDisconnected, (participant) => {
          console.log("Participant disconnected:", participant.identity);
          setRemoteTracks((prev) =>
            prev.filter(
              (t) =>
                !participant.videoTracks.some((pub) => pub.track?.sid === t.sid)
            )
          );
        });
      } catch (err) {
        console.error("Error connecting to LiveKit:", err);
      }
    };

    joinRoom();

    return () => {
      room.disconnect();
    };
  }, [token, roomName]);

  return (
    <div>
      <h2>Local Video</h2>
      <div
        ref={localVideoRef}
        style={{
          width: 320,
          height: 240,
          background: "black",
          border: "2px solid #555",
        }}
      />

      <h2>Remote Videos</h2>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
        {remoteTracks.map((track) => (
          <div
            key={track.sid}
            style={{
              width: 320,
              height: 240,
              background: "black",
              border: "2px solid #555",
            }}
          >
            <video
              ref={(el) => {
                if (el) track.attach(el);
              }}
              autoPlay
              playsInline
              style={{ width: "100%", height: "100%" }}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default LiveKitTest;
