const express = require("express");
const fs = require("fs");
const path = require("path");
const session = require("express-session");

const app = express();
const PORT = 3000;

const MOVIE_FILE = path.join(__dirname,"filmy.json");
const USER_FILE = path.join(__dirname,"users.json");

app.use(express.json());
app.use(express.urlencoded({extended:true}));

app.use(session({
    secret:"secret123",
    resave:false,
    saveUninitialized:false
}));

app.use(express.static("public"));

function read(file){
    if(!fs.existsSync(file)){
        fs.writeFileSync(file,"[]");
    }
    return JSON.parse(fs.readFileSync(file));
}

function save(file,data){
    fs.writeFileSync(file,JSON.stringify(data,null,2));
}

function requireLogin(req,res,next){
    if(!req.session.user){
        return res.status(401).json({error:"Musisz być zalogowany"});
    }
    next();
}

app.get("/api/user",(req,res)=>{
    res.json({user:req.session.user || null});
});

app.post("/api/register",(req,res)=>{

    const {username,password}=req.body;

    if(!username || !password){
        return res.status(400).json({error:"Podaj login i hasło"});
    }

    const users=read(USER_FILE);

    if(users.find(u=>u.username===username)){
        return res.status(400).json({error:"Użytkownik już istnieje"});
    }

    users.push({username,password});
    save(USER_FILE,users);

    req.session.user=username;

    res.json({message:"Rejestracja udana"});
});

app.post("/api/login",(req,res)=>{

    const {username,password}=req.body;

    const users=read(USER_FILE);

    const user=users.find(u=>u.username===username && u.password===password);

    if(!user){
        return res.status(400).json({error:"Niepoprawne dane"});
    }

    req.session.user=username;

    res.json({message:"Zalogowano"});
});

app.post("/api/logout",(req,res)=>{
    req.session.destroy(()=>{
        res.json({message:"Wylogowano"});
    });
});

function readMovies(){
    return read(MOVIE_FILE);
}

function saveMovies(m){
    save(MOVIE_FILE,m);
}

function generateId(movies){
    return movies.length?Math.max(...movies.map(m=>m.id))+1:1;
}

app.get("/api/movies",(req,res)=>{
    res.json(readMovies());
});

app.post("/api/movies", requireLogin, (req, res) => {
  try {
    const { title, description, year } = req.body;

    if (!title || !year) return res.status(400).json({ error: "Podaj tytuł i rok" });

    const movies = readMovies();

    const exists = movies.find(m => m.title.toLowerCase() === title.toLowerCase());
    if (exists) return res.status(400).json({ error: "Film o tym tytule już istnieje" });

    const movie = {
      id: generateId(movies),
      title,
      description,
      year: parseInt(year),
      ratings: [],
      comments: []
    };

    movies.push(movie);
    saveMovies(movies);

    res.json({ message: "Film dodany" });

  } catch (err) {
    console.error(err); 
    res.status(500).json({ error: "Wystąpił błąd serwera" });
  }
});

app.post("/api/movies/:id/rate", requireLogin, (req, res) => {

    const { rating } = req.body;

    if(!rating || rating < 1 || rating > 10){
        return res.status(400).json({error:"Ocena 1-10"});
    }

    const movies = readMovies();
    const movie = movies.find(m => m.id == req.params.id);

    if(!movie){
        return res.status(404).json({error:"Film nie istnieje"});
    }
    const alreadyRated = movie.ratings.find(r => r.user === req.session.user);
    if(alreadyRated){
        return res.status(400).json({error:"Już oceniłeś ten film"});
    }

    movie.ratings.push({
        user: req.session.user,
        value: parseInt(rating)
    });

    saveMovies(movies);

    res.json({message:"Dodano ocenę"});
});

app.post("/api/movies/:id/comment", requireLogin, (req,res)=>{

    const {text} = req.body;

    if(!text){
        return res.status(400).json({error:"Komentarz pusty"});
    }

    const movies = readMovies();
    const movie = movies.find(m => m.id == req.params.id);

    if(!movie){
        return res.status(404).json({error:"Film nie istnieje"});
    }

    movie.comments.push({
        user:req.session.user,
        text,
        date:Date.now()
    });

    saveMovies(movies);

    res.json({message:"Dodano komentarz"});
});

app.listen(PORT, "192.168.1.86", () => {
  console.log(`Serwer działa pod adresem: http://192.168.1.86:${PORT}`);
});