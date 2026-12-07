const promptInput = document.getElementById("prompt");
const generateBtn = document.getElementById("generateBtn");
const resultDiv = document.getElementById("result");
generateBtn.addEventListener("click", async function () {
    const userPrompt = promptInput.value;
    if (userPrompt === "") {
        resultDiv.innerText = "Please enter a prompt!";
        return;
    }
    resultDiv.innerText = "Generating... Please wait.";
    try {
        const response = await fetch("http://localhost:3000/generate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                prompt: userPrompt
            })
        });
        const data = await response.json();
        if (data.result) {
    document.getElementById("preview").srcdoc = data.result;
    resultDiv.innerText = "Website generated successfully!";
} else {
    resultDiv.innerText = data.error || data.message;
}
    } catch (error) {
        resultDiv.innerText = "Unable to connect to backend.";
        console.log(error);
    }
});