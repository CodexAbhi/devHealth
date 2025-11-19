document.addEventListener("DOMContentLoaded", () => {
  const videoFeed = document.getElementById("videoFeed");
  const startButton = document.getElementById("startButton");
  const metrics = document.getElementById("metrics");
  const neckAngle = document.getElementById("neckAngle");
  const torsoAngle = document.getElementById("torsoAngle");
  const postureStatus = document.getElementById("postureStatus");

  let isStreaming = false;
  let alertSound = new Audio("/static/sounds/alert.mp3");
  let soundInterval = null;
  let isPopupVisible = false;

  // Create popup element
  const popup = document.createElement("div");
  popup.innerHTML = `
    <div class="fixed bottom-8 right-8 transition-all duration-300 translate-y-8 opacity-0 pointer-events-none p-8" id="posturePopup">
      <div class="bg-white rounded-xl shadow-lg border border-red-100 p-6 flex items-start gap-6 max-w-md">
        <div class="flex-1">
          <h3 class="text-red-600 font-semibold text-xl mb-2">Bad Posture Detected!</h3>
          <p class="text-gray-600 text-base leading-relaxed">Please adjust your sitting position for better posture and comfort.</p>
        </div>
        <button class="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-lg" id="closePopup">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(popup);

  const posturePopup = document.getElementById("posturePopup");
  const closePopupBtn = document.getElementById("closePopup");

  // Set default placeholder image
  videoFeed.src = "/static/images/placeholder.svg";

  function showPopup() {
    if (!isPopupVisible) {
      isPopupVisible = true;
      posturePopup.classList.remove(
        "translate-y-8",
        "opacity-0",
        "pointer-events-none"
      );
      posturePopup.classList.add("translate-y-0", "opacity-100");

      // Start beeping
      if (!soundInterval) {
        playAlertSound();
        soundInterval = setInterval(playAlertSound, 1000);
      }
    }
  }

  function hidePopup() {
    if (isPopupVisible) {
      isPopupVisible = false;
      posturePopup.classList.add(
        "translate-y-8",
        "opacity-0",
        "pointer-events-none"
      );
      posturePopup.classList.remove("translate-y-0", "opacity-100");

      // Stop beeping
      if (soundInterval) {
        clearInterval(soundInterval);
        soundInterval = null;
      }
    }
  }

  function playAlertSound() {
    alertSound.play().catch((error) => {
      console.log("Audio playback failed:", error);
    });
  }

  // Single updateMetrics function with popup functionality
  function updateMetrics(data) {
    neckAngle.textContent = `${data.neck_angle.toFixed(1)}°`;
    torsoAngle.textContent = `${data.torso_angle.toFixed(1)}°`;

    postureStatus.textContent =
      data.posture.charAt(0).toUpperCase() + data.posture.slice(1);
    postureStatus.className = `status-indicator ${
      data.posture === "good" ? "status-good" : "status-bad"
    }`;

    // Show/hide popup based on posture
    if (data.posture === "bad") {
      showPopup();
    } else {
      hidePopup();
    }
  }

  closePopupBtn.addEventListener("click", () => {
    hidePopup();
  });

  async function startDetection() {
    try {
      videoFeed.src = `/video_feed?t=${Date.now()}`;
      isStreaming = true;
      startButton.textContent = "Stop Detection";
      startButton.classList.remove("bg-indigo-600", "hover:bg-indigo-700");
      startButton.classList.add("bg-red-600", "hover:bg-red-700");
      metrics.classList.remove("hidden");

      videoFeed.onerror = () => {
        console.error("Video feed error");
        stopDetection();
      };

      pollMetrics();
    } catch (error) {
      console.error("Failed to start detection:", error);
      stopDetection();
    }
  }

  async function stopDetection() {
    try {
      videoFeed.src = "/static/images/placeholder.svg";
      isStreaming = false;
      startButton.textContent = "Start Detection";
      startButton.classList.remove("bg-red-600", "hover:bg-red-700");
      startButton.classList.add("bg-indigo-600", "hover:bg-indigo-700");
      metrics.classList.add("hidden");
      hidePopup(); // Hide popup when stopping detection

      const response = await fetch("/stop_camera");
      if (!response.ok) {
        throw new Error("Failed to stop camera");
      }
    } catch (error) {
      console.error("Error stopping detection:", error);
    }
  }

  async function pollMetrics() {
    if (!isStreaming) return;

    try {
      const response = await fetch("/metrics");
      const data = await response.json();
      updateMetrics(data);
    } catch (error) {
      console.error("Error polling metrics:", error);
    }

    if (isStreaming) {
      setTimeout(pollMetrics, 200);
    }
  }

  startButton.addEventListener("click", async () => {
    if (!isStreaming) {
      await startDetection();
    } else {
      await stopDetection();
    }
  });

  window.addEventListener("beforeunload", () => {
    if (isStreaming) {
      fetch("/stop_camera").catch(console.error);
    }
    if (soundInterval) {
      clearInterval(soundInterval);
    }
  });
});
