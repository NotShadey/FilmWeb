function showMessage(text){
    const box=document.getElementById("message");
    if(box) box.innerText=text;
}

async function checkUser(){

    const res=await fetch("/api/user");
    const data=await res.json();

    const auth=document.getElementById("auth");
    const addBtn=document.getElementById("addBtn");

    if(!auth) return;

    if(data.user){

        auth.innerHTML =
        `Zalogowany: ${data.user}
        <button onclick="logout()">Wyloguj</button>`;

        if(addBtn) addBtn.style.display="inline-block";

    }else{

        auth.innerHTML =
        `<button onclick="location.href='login.html'">Logowanie</button>`;

        if(addBtn) addBtn.style.display="none";
    }
}

function showOverlayMessage(text){

    const box = document.getElementById("overlayMessage");

    if(!box) return;

    box.innerText = text;

    box.style.display = "block";

}

async function logout(){
    await fetch("/api/logout",{method:"POST"});
    location.reload();
}
async function login(){

    const username = document.getElementById("loginUser").value;
    const password = document.getElementById("loginPass").value;

    const res = await fetch("/api/login",{
        method:"POST",
        headers:{ "Content-Type":"application/json"},
        body: JSON.stringify({username,password})
    });

    const data = await res.json();

    if(!res.ok){
        showMessage(data.error);
        return;
    }

    location.href="index.html";
}

async function register(){

    const username=document.getElementById("regUser").value;
    const password=document.getElementById("regPass").value;

    if(!username || !password){
        showMessage("Podaj login i hasło");
        return;
    }

    const res=await fetch("/api/register",{
        method:"POST",
        headers:{ "Content-Type":"application/json"},
        body:JSON.stringify({username,password})
    });

    const data=await res.json();

    if(!res.ok){
        showMessage(data.error);
        return;
    }

    showMessage("Konto utworzone!");

    setTimeout(()=>{
        location.href="login.html";
    },1000);
}

async function loadMovies(){

    const res = await fetch("/api/movies");
    const movies = await res.json();

    const box = document.getElementById("movies");
    box.innerHTML = "";

    movies.forEach(m => {

        const avg = m.ratings.length
            ? (m.ratings.reduce((a,b)=>a+b.value,0)/m.ratings.length).toFixed(2)
            : "Brak ocen";

        box.innerHTML += `
            <div class="movieCard" onclick="openMovie(${m.id})">

            <h3>${m.title}</h3>
            <p>Rok: ${m.year}</p>
            <p>Średnia ocena: ${avg}</p>

            </div>
        `;
    });
}

async function openMovie(id){

    const res = await fetch("/api/movies");
    const movies = await res.json();

    const movie = movies.find(m=>m.id==id);

    const avg = movie.ratings.length
        ?(movie.ratings.reduce((a,b)=>a+b.value,0)/movie.ratings.length).toFixed(2)
        :"Brak ocen";

    const comments = movie.comments.map(c=>
        `<p><b>${c.user}</b>: ${c.text}</p>`
    ).join("");

    const overlay = document.createElement("div");

    overlay.id="movieOverlay";

    overlay.innerHTML = `

        <div id="movieWindow">

        <button class="closeMovie" onclick="closeMovie()">X</button>
        <div id="overlayMessage"></div>

        <h1>${movie.title}</h1>

        <p><b>Rok:</b> ${movie.year}</p>

        <p>${movie.description}</p>

        <p><b>Średnia ocena:</b> <span id="movieAvg">${avg}</span></p>

        <hr>

        <h2>Oceń film</h2>

        <input id="rate-${movie.id}" type="number" min="1" max="10">

        <button class="movieBtn" onclick="rateMovie(${movie.id})">
        Oceń
        </button>

        <hr>

        <h2>Komentarze</h2>

        <div id="commentList">
        ${movie.comments.map(c=>`
        <div class="comment">
        <b>${c.user}</b><br>
        ${c.text}
        </div>
        `).join("")}
        </div>

        <textarea id="commentText" placeholder="Napisz komentarz..."></textarea>

        <button class="movieBtn" onclick="addComment(${movie.id})">
        Dodaj komentarz
        </button>
        <br><br>
        </div>
    `;

    document.body.appendChild(overlay);
}

function closeMovie(){
    document.getElementById("movieOverlay").remove();
}

async function addComment(id){

    const text = document.getElementById("commentText").value;

    const res = await fetch("/api/movies/"+id+"/comment",{

        method:"POST",
        headers:{ "Content-Type":"application/json" },

        body:JSON.stringify({text})

    });

    const data = await res.json();

    showOverlayMessage(data.message || data.error);

    document.getElementById("commentText").value="";

    await refreshMovieOverlay(id);
    loadMovies();
}

async function addMovie(){

    const title=document.getElementById("title").value;
    const year=document.getElementById("year").value;
    const description=document.getElementById("description").value;

    if(!title || !year){
        showMessage("Podaj tytuł i rok");
        return;
    }

    const res=await fetch("/api/movies",{
        method:"POST",
        headers:{ "Content-Type":"application/json"},
        body:JSON.stringify({title,year,description})
    });

    const data=await res.json();

    showMessage(data.message || data.error);

    location.href="/";
}

async function rateMovie(id){

    const rating = document.getElementById("rate-" + id).value;

    if(!rating){
        showMessage("Podaj ocenę");
        return;
    }

    const res = await fetch("/api/movies/" + id + "/rate", {
        method:"POST",
        headers:{ "Content-Type":"application/json"},
        body: JSON.stringify({rating})
    });

    const data = await res.json();

    showOverlayMessage(data.message || data.error);

    await refreshMovieOverlay(id);
    loadMovies();
}

async function getMovie(id){

    const res = await fetch("/api/movies");
    const movies = await res.json();

    return movies.find(m => m.id == id);

}

async function refreshMovieOverlay(id){

    const movie = await getMovie(id);

    const avg = movie.ratings.length
        ? (movie.ratings.reduce((a,b)=>a+b.value,0)/movie.ratings.length).toFixed(2)
        : "Brak ocen";

    document.getElementById("movieAvg").innerText = avg;

    const commentsHTML = movie.comments.map(c=>`
        <div class="comment">
            <b>${c.user}</b><br>
            ${c.text}
        </div>
    `).join("");

    document.getElementById("commentList").innerHTML = commentsHTML;

}

checkUser();
loadMovies();