document.addEventListener("DOMContentLoaded", () => {
    const generateBtn = document.getElementById("GenerateBtn");
    const voiceBtn = document.getElementById("voiceBtn");
    const textInput = document.getElementById("textInput");
    const imageContainer = document.getElementById("imageContainer");
    const loading = document.getElementById("loading");

    //  Add your Hugging Face API URL and Token here
    const API_URL = "https://api-inference.huggingface.co/models/<your-model>";
     const HF_TOKEN = "<your-hugging-face-token>";

    async function generateImage(promptText) {
        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${HF_TOKEN}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    inputs: promptText
                })
            });

            if (!response.ok) throw new Error("API request failed");

            const imageBlob = await response.blob();
            return URL.createObjectURL(imageBlob);
        } catch (error) {
            console.error("Error generating image:", error);
            return null;
        }
    }

    generateBtn.addEventListener("click", async () => {
        const input = textInput.value.trim();
        imageContainer.innerHTML = "";

        if (!input) {
            alert("Please enter a valid input.");
            return;
        }

        loading.style.display = "block";

        const imageUrl = await generateImage(input);
        loading.style.display = "none";

        if (imageUrl) {
            const img = document.createElement("img");
            img.src = imageUrl;
            img.alt = input;
            imageContainer.appendChild(img);

            const downloadBtn = document.createElement("button");
            downloadBtn.textContent = "Download Image";
            downloadBtn.addEventListener("click", () => {
                const link = document.createElement("a");
                link.href = imageUrl;
                link.download = "generated-image.png";
                link.click();
            });
            imageContainer.appendChild(downloadBtn);
        } else {
            alert("Failed to generate image. Please try again.");
        }
    });

    // Voice Recognition
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
        alert("Your browser does not support Speech Recognition.");
        voiceBtn.disabled = true;
    } else {
        const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
        recognition.lang = "en-US";

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            console.log("Voice input:", transcript);
            textInput.value = transcript;

            // Auto-generate image after speech input
            generateBtn.click();
        };

        recognition.onend = () => {
            voiceBtn.style.display = "inline-block";
        };

        voiceBtn.addEventListener("click", () => {
            voiceBtn.style.display = "none";
            recognition.start();
        });
    }
});
