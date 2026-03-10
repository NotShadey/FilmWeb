let mode="login";

function showMessage(text){
document.getElementById("message").innerText=text;
}

function toggleMode(){

    const title=document.getElementById("title");
    const btn=document.querySelector("button");

    if(mode==="login"){

        mode="register";
        title.innerText="Rejestracja";
        btn.innerText="Zarejestruj";

    }else{

        mode="login";
        title.innerText="Logowanie";
        btn.innerText="Zaloguj";

    }

}

async function submitAuth(){

    const username=document.getElementById("username").value;
    const password=document.getElementById("password").value;

    if(!username || !password){
        showMessage("Podaj login i hasło");
        return;
    }

    const res=await fetch("/api/"+mode,{
        method:"POST",
        headers:{ "Content-Type":"application/json"},
        body:JSON.stringify({username,password})
    });

    const data=await res.json();

    if(!res.ok){
        showMessage(data.error);
        return;
    }

location.href="/";

}