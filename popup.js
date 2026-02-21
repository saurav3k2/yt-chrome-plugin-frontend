document.getElementById("testButton").addEventListener("click", async () => {
    const randomText = ["This is awesome!"  , "not good at all.", "I love this!", "This is terrible."][Math.floor(Math.random() * 4)];

    try{
        const response = await fetch("http://localhost:5000/predict", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ comments: [randomText] })

        });
        const result = await response.json();
        console.log("API Response:" , result);
        document.getElementById("response").innerText =  json.stringify(result);
    } catch (error) {
        console.error("Error calling API:", error);
    
    }
});

