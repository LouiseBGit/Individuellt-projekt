//funktion för att visa tid och datum
function showClock() {
    const timeAndDate = new Date(); //hämtar nuvarande tid och datum från datorn

    const hours = String(timeAndDate.getHours()).padStart(2, "0"); //hämtar timmar. Gör till en sträng för att kunna lägga till 4 siffror om klockan är "tre siffror"
    const minutes = String(timeAndDate.getMinutes()).padStart(2, "0");//hämtar minuter. Gör samma som timmarna

    const date = String(timeAndDate.toLocaleDateString("sv-SE", {day: "numeric", month: "long", year: "numeric"})); //toLocalDateString() -färdig text på månaden. Hämtas från datorn. svenskt format 

    //sätter tid och datum i HTML:en
    document.getElementById("clock").textContent = `${hours}: ${minutes}`;
    document.getElementById("date").textContent = date;

}

showClock(); //kör denna funktion direkt, annars är sidan tom

setInterval(showClock, 1000); //uppdaterar genom att köra funktionen varje sekund

const title = document.getElementById("title"); //hittar elementet med id: title (title blir nu referensen)

//lyssnar efter "klick". Då körs koden i funktionen
title.addEventListener("click", () => {
    const input = document.createElement("input"); //skapar en textlåda i minnet
    input.value = " Ange nytt namn på rubrik..."; //hårdkodar texten som står i rutan
    title.replaceWith(input); //tar bort och ersätter rubriken
    input.focus(); //focus() -markören fokuseras till textlådan

//"blur" lyssnar efter att användaren klickar utanför textrutan
    input.addEventListener("blur", () => {
        title.textContent = input.value; //den nya texten läggs som Rubrikens text
        input.replaceWith(title);
        localStorage.setItem("title", input.value); //sparar rubriken (title) i webbläsaren med localStorage så den finns kvar nästa gång
    });
});

//hämtar den sparade rubriken vid start
const lastTitle = localStorage.getItem("title");
if (lastTitle) {
    title.textContent = lastTitle;
}

let links = JSON.parse(localStorage.getItem("links")) || []; //hämta ev sparade länkar från localStorage (annars tom array)

//funktion för att uppdatera listan
function updateLinks() {
    const linkList = document.getElementById("link-list");
    linkList.innerHTML = ""; //töm listan

    links.forEach((link, index) => {
        const li = document.createElement("li"); //skapar rad.

        const a = document.createElement("a"); //skapar länk
        a.href = link.url; //sätter url:en
        a.textContent = link.title; //sätter länkens namn
        a.target = "_blank"; //öppnar länk i nytt fönster 

        const removeButton = document.createElement("button"); //skapar knapp för att ta bort länken
        removeButton.textContent = "-";

        removeButton.addEventListener("click", () => {
            links.splice(index, 1); //ta bort från array. 1 st sak från postition index. Minusknappen vet vilket index länken har. Splice() ändrar arrayen.
            localStorage.setItem("links", JSON.stringify(links)); //spara igen
            updateLinks(); //uppdaterar listan
        });

        li.appendChild(a); //lägger till länk i listan
        li.appendChild(removeButton);

        linkList.appendChild(li); //lägger in rad i listan. i HTML läggs det in i ett li-element i ul-listan.
    });
}

//funktion för att lägga till en länk
document.getElementById("add-link").addEventListener("click", () => {
    const titleName = document.getElementById("link-title");
    const urlName = document.getElementById("link-url");

    if (!titleName.value || !urlName.value) return; //gör inget om tom input.

    links.push({ title: titleName.value, url: urlName.value }); //lägg till i array. push() lägger till det skapade objektet sist i arrayen. 
    localStorage.setItem("links", JSON.stringify(links));

    titleName.value = "";
    urlName.value = "";

    updateLinks(); //uppdaterar listan när något läggs till/ tas bort.
});


updateLinks(); //visa tillagd länk från localStorage.

//funktion för att hämta vädret från API, med rätt position. 
function Weather(lat, lon) {
    const url = `https://opendata-download-metfcst.smhi.se/api/category/pmp3g/version/2/geotype/point/lon/${lon}/lat/${lat}/data.json`; //API-url. 


    const codes = {
        1: "Klart väder",
        2: "Halvklart",
        3: "Mulet",
        4: "Dimma",
        5: "Lätta regnskurar",
        6: "Kraftiga regnskurar",
        7: "Snö",
        8: "Hagel"
    };

//hämtar data. 
    fetch(url) 
    .then(answer => answer.json())//gör om svar till JSON-format.
    .then(data => {
        const days = [
            { id: "weather-today", timeIndex: 0 },
            { id: "weather-tomorrow", timeIndex: 12 }, //siffran är timmar framåt. 
            { id: "weather-next", timeIndex: 24 }
        ];
        days.forEach(day => {//loopar igenom arrayen days.
            const temp = data.timeSeries[day.timeIndex].parameters.find(p => p.name === "t").values[0];//hämtar temperatur. Letar efter rätt index och parametern t för temperatur. Values är värdet.
            const desc = data.timeSeries[day.timeIndex].parameters.find(p => p.name === "Wsymb2").values[0];//hämtar beskrivningen på vädret på samma sätt som ovan.
            const infoWeather = codes[desc] || "Okänt väder"; //översätter kod till text. 
            const coldOrHot = temp > 0 ? "+" : "";

            const container = document.getElementById(day.id); //sätter i HTML. Hittar rätt kort (id) och lägger in infon i elementet
            container.querySelector(".temp").textContent = `${coldOrHot}${temp}°C`;
            container.querySelector(".info").textContent = infoWeather;
        })
        
            
    })
    .catch(ops => { //felhantering
        console.error("Det uppstod ett fel...:", ops);
        document.getElementById("temp").textContent = "---";
        document.getElementById("info").textContent = "---";
    });

    
}

if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(position => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        Weather(lat, lon); //SMHI API
        apiWeather(lat, lon); //OpenWeather API
    }, () => {
        // Om användaren nekar plats blir det Stockholm
        Weather(59.33, 18.06);
        apiWeather(59.33, 18.06);
    });
} else {
    // Om geolocation inte stöds (Stockholm)
    Weather(59.33, 18.06);
    apiWeather(59.33, 18.06);
}

//förinställda bakgrundsbilder
const backgroundImages = [
    "images/logga.jpg",
    "images/logga2.jpg"
];

let currentIndex = 0; //håller koll på vilken bild som visas

function changeImage() {
    currentIndex++; //nästan bild i arrayen
    if (currentIndex >= backgroundImages.length) currentIndex = 0; // loopar tillbaka
    document.body.style.backgroundImage = `url('${backgroundImages[currentIndex]}')`; //sätter bakgrundsbilden, i hela body, till den nya bilden i arrayen
}

// koppla funktionen till knapp -klick
document.getElementById("changeImageBackground").addEventListener("click", changeImage);


//funktion för OpenWeather API
function apiWeather(lat, lon) {
    const api = "19c0543479a6f8ba91d437f65263e02e";
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${api}&units=metric&lang=sv`; 

    //hämtar data från API:et
    fetch(url)
        .then(response => response.json())
        .then(data => {
            //hämtar det vi vill visa
            const temp = data.main.temp; //temperatur hämtas från main-objektet i API-svaret. 
            const desc = data.weather[0].description; //beskrivning av vödret
            const city = data.name; //stadens namn

            //hitta kortet api-weather
            const container = document.getElementById("api-weather");
            
            //det som visas i HTML. Math.round() avrundar temperaturen till närmsta heltal.
            container.querySelector(".city").textContent = `${city}`;
            container.querySelector(".temp").textContent = `${Math.round(temp)}°C`;
            container.querySelector(".info").textContent = desc;
            container.querySelector(".moreInfo").textContent = `Känns som: ${Math.round(data.main.feels_like)}°C`;
        })
        .catch(error => {
            console.error("Det gick fel:", error);
        });

}

const text = document.getElementById("text");

//sparad text kommer upp igen när sidan laddas
//notes är nyckeln (|| "" om inget finns)
const savedText = localStorage.getItem("notes") || "";
text.value = savedText; //sätter i textrutan

//spara när något nytt skrivs
text.addEventListener("input", () => {
    localStorage.setItem("notes", text.value);
});

// //UNSPLASH API KEY
// const unsplashApiKey = "";

// function backgroundImageUrl() {
//     const url = ``; //URL från Unsplash API för att hämta slumpad bild

//     //när API svarar kommer ett response-objekt som görs om till JSON och sen gör vi något med den data som kommer
//     fetch(url)
//     .then(response => response.json())
//     .then(data => {
//         const imageUrl = data.urls.regular; //hämta bildens URL från API-svaret. Får data som innehåller urls, går in i objektet urls och hämtar storleken regular
//         document.body.style.backgroundImage = `url('${imageUrl}')`; //kopplar till hela sidan (body) = sätt som bakgrund. Koppar den till CSS via JavaScript

//     })
//     .catch(error => {
//         console.error("Det gick fel:", error); //felhantering
//     });
// }

// document.getElementById("changeImageBackground").addEventListener("click", backgroundImageUrl);






