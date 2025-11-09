const http = require('http');
const fs = require('fs').promises;
const { createReadStream } = require('fs');
const path = require('path');
const url = require('url');
const PORT = 3000;

const estensioni = {
    ".html": [{ "Content-Type": "text/html" }, "./html/"],
    ".css": [{ "Content-Type": "text/css" }, "./css/"],
    ".js": [{ "Content-Type": "text/javascript" }, "./js/"],
    ".jpg": [{ "Content-Type": "image/jpeg" }, "./img/"],
    ".png": [{ "Content-Type": "image/png" }, "./img/"],
    ".jpeg": [{ "Content-Type": "image/jpeg" }, "./img/"],
};
const discardedExtensions = {
    ".ico": true, 
    ".json": true
};

const regex = {
    "nome" : /^[a-zA-Z]+$/,
    "cognome" : /^[a-zA-Z]+$/,
    "email" : /^[a-zA-Z.]+@[a-zA-Z]+(\.[a-zA-Z]{1,}){1,}$/,
    "data": /^\d{4}-\d{2}-\d{2}$/,
    "genere": /^(maschile)|(femminile)|(altro)$/,
    "password": /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]{8,}$/,
    "patenti": /(macchina)|(moto)|(barca)/,
    "scuola": /^(liceo)|(istituto_tecnico)|(istituto_professionale)|(altro)$/,
    "commenti": /^.*$/,
    "immagine" : /^.+\.((png)|(jpg)|(jpeg))$/
};



function requestHandler(request, response){
    let request_url = path.basename(request.url);
    console.log("Richiesta per: " + request_url)
    if(request_url.includes("?")){
        //Incontrato un form
        form(request_url, response)
    } else {
        carica(request_url, response)
    }

    

    
}

async function carica(request_url, response) {
    if(request_url == "")
        request_url = "index.html"

    estensione = path.extname(request_url)
    info = estensioni[estensione]

    if (info){
        //Estensione supportata
        const filePath = path.join(__dirname, info[1], request_url);
        try {
            data = await fs.readFile(filePath)
            response.writeHead(200, info[0])
            response.end(data)
        } catch (error) {
            console.error("Errore nella lettura dal server di: " + request_url)
            response.writeHead(500, {"Content-Type": "text/plain"})
            response.end("Errore interno del server")
        }

    } else if (discardedExtensions[estensione]) {
        console.log("Richiesta scartata per url: " + request_url);
        response.writeHead(204);
        response.end();
    } else {
        
        console.log("Errore 415, estensione non supportata: " + request_url);
        response.writeHead(415);
        response.end();
    }
}

async function form(request_url, response) {

    
    const parsed = url.parse(request_url,  true)
    let nome = parsed.query.cognome
    let cognome = parsed.query.cognome
    let email = parsed.query.email
    let data = parsed.query.data
    let genere = parsed.query.genere
    let password = parsed.query.password
    let patenti = parsed.query.patenti
    let scuola = parsed.query.scuola
    let commenti = parsed.query.commenti
    let immagine = parsed.query.immagine

    let string_errore = ""
    if (regex["nome"].test(nome)) {
        console.log(nome + " Ok")
    } else {
        string_errore += "<li>Errore campo nome</li>"
        console.log(nome + " ERR")
        nome = ""
    }
    if (regex["cognome"].test(cognome)) {
        console.log(cognome + " Ok")
    } else {
        string_errore += "<li>Errore campo cognome</li>"
        console.log(cognome + " ERR")
        cognome = ""
    }

    if (regex["email"].test(email)) {
        console.log(email + " Ok")
    } else {
        string_errore += "<li>Errore campo email</li>"
        console.log(email + " ERR")
        email = ""
    }
    if (regex["data"].test(data)) {
        console.log(data + " Ok")
    } else {
        string_errore += "<li>Errore campo data</li>"
        console.log(data + " ERR")
        data = ""
    }
    if (regex["genere"].test(genere)) {
        console.log(genere + " Ok")
    } else {
        string_errore += "<li>Errore campo genere</li>"
        console.log(genere + " ERR")
        genere = ""
    }
    if (regex["password"].test(password)) {
        console.log(password + " Ok")
    } else {
        string_errore += "<li>Errore campo password</li>"
        console.log(password + " ERR")
        password = ""
    }
    if (regex["patenti"].test(patenti)) {
        console.log(patenti + " Ok")
    } else {
        string_errore += "<li>Errore campo patenti</li>"
        console.log(patenti + " ERR")
        patenti = ""
    }
    if (regex["scuola"].test(scuola)) {
        console.log(scuola + " Ok")
    } else {
        string_errore += "<li>Errore campo scuola</li>"
        console.log(scuola + " ERR")
        scuola = ""
    }
    if (regex["commenti"].test(commenti)) {
        console.log(commenti + " Ok")
    } else {
        string_errore += "<li>Errore campo commenti</li>"
        console.log(commenti + " ERR")
        commenti = ""
    }
    if (regex["immagine"].test(immagine)) {
        console.log(immagine + " Ok")
    } else {
        string_errore += "<li>Errore campo immagine</li>"
        console.log(immagine + " ERR")
        immagine = ""
    }

    if (string_errore == ""){
        response.writeHead(202, {"Content-Type": "text/plain"})
        response.end("Form inviato con successo")
    } else {
        //Validazione specifica
        //Radio
        let maschile = (genere == "maschile") ? "checked" : ""
        let femminile = (genere == "femminile") ? "checked" : ""
        let altro = (genere == "altro") ? "checked" : ""

        //CheckBox
        let macchina = patenti.includes("macchina") ? "checked" : ""
        let moto = patenti.includes("moto") ? "checked" : ""
        let barca = patenti.includes("barca") ? "checked" : ""

        //Lista
        let liceo = (scuola == "liceo") ? "selected" : ""
        let istituto_tecnico = (scuola == "istituto_tecnico") ? "selected" : ""
        let istituto_professionale = (scuola == "istituto_professionale") ? "selected" : ""
        let scuola_altro = (scuola == "altro") ? "selected" : ""

        console.log(maschile, femminile, altro, macchina, moto, barca, liceo, istituto_tecnico, istituto_professionale, scuola_altro)


        response.writeHead(400, {"Content-Type": "text/html"})
        response.end(`
            <!DOCTYPE html>
            <html lang="it-IT">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>Sito con form con html</title>
                <link rel="stylesheet" href="form.css">
            </head>
            <body>
                <h1>Sito con form con messaggio di errore</h1>
                <form action="/invia" method="get">
                    <fieldset>
                        <legend>Dati anagrafici</legend>
                        <label for="nome">Nome: <input type="text" name="nome" id="nome" value="${nome}"></label>
                        <label for="cognom">Cognome: <input type="text" name="cognome" id="cognome" value="${cognome}"></label>
                        <label for="email">Email: <input type="email" name="email" id="email" value="${email}"></label>
                        <label for="data">Data di nascita: <input type="date" name="data" id="data" value="${data}"></label>
                        <label for="genere">Seleziona il genere</label>

                        <!--Serie di di radio button-->
                        <div class="radio">
                            <label for="maschile"><input type="radio" name="genere" id="maschile" value="maschile" ${maschile}>Maschile</label>
                            <label for="femminile"><input type="radio" name="genere" id="femminile" value="femminile" ${femminile}>Femminile</label>
                            <label for="altro"><input type="radio" name="genere" id="altro" value="altro" ${altro}>Altro</label>
                        </div>
                    </fieldset>
                    <fieldset>
                        <legend>Password personale</legend>
                        <input type="password" name="password" id="password" value="${password}">
                    </fieldset>
                    <fieldset>
                        <legend>Dati Personali</legend>
                        <label for="patenti">Seleziona le patenti possedute:</label>

                        <!--Serie di checkbox-->
                        <div class="checkbox">
                            <label for="macchina"><input type="checkbox" name="patenti" id="macchina" value="macchina" ${macchina}>Patente A (moto)</label>
                            <label for="moto"><input type="checkbox" name="patenti" id="moto" value="moto" ${moto}>Patente B (macchina)</label>
                            <label for="barca"><input type="checkbox" name="patenti" id="barca" value="barca" ${barca}>Patente C (camion)</label>
                        </div>
                        <label for="scuola">Scuola superiore frequentata:</label>
                        <select name="scuola" id="scuola">
                            <option value="liceo" ${liceo}>Liceo</option>
                            <option value="istituto_tecnico" ${istituto_tecnico}>Istituto tecnico</option>
                            <option value="istituto_professionale" ${istituto_professionale}>Istituto professionale</option>
                            <option value="altro" ${scuola_altro}>Altro</option>
                        </select>
                        <label for="commenti">Inserisci qui i tuoi commenti:</label>
                        <textarea name="commenti" id="commenti" rows="4" cols="50">${commenti}</textarea>
                        <label for="immagine">Carica la tua immagine profilo (.png, .jpeg, .jpg): <input type="file" name="immagine" id="immagine" value="${immagine}"></label>

                    </fieldset>
                    <input type="submit" value="Invia">
                    <p>Si sono verificati i seguenti errori di validazione:</p>
                    <ul>${string_errore}</ul>
                    <p>Ri-allegare la foto profilo</p>
                </form>
            </body>
            </html>
            `)
    }

    console.log(parsed);
}

async function pagina404(response) {
    file = "./404.html"
    data = fs.readFile(file)
    response.writeHead(404, {"Content-Type": "text/html"})
    response.end(data)
}





const server = http.createServer(requestHandler);

server.listen(PORT, () => {
    console.log("Server in ascolto sulla porta " +  PORT);
});