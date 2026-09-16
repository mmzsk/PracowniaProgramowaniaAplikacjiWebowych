const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

const server = http.createServer((req, res) => {
    if (req.url === '/' || req.url === '/glowna') {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Strona główna');
    } 
    else if (req.url === '/dane') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        const jsonDocument = {
            nazwa: "Aplikacja Node.js",
            wersja: "1.0.0",
            status: "Działa poprawnie",
            technologie: ["JavaScript", "Node.js"]
        };
        res.end(JSON.stringify(jsonDocument));
    } 
    else if (req.url === '/html-z-kodu') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        const html = `
            <!DOCTYPE html>
            <html lang="pl">
            <head>
                <meta charset="UTF-8">
                <title>Generowany HTML</title>
            </head>
            <body>
                <h1>Witaj!</h1>
                <p>Ten kod HTML został wygenerowany bezpośrednio w zmiennej (wewnątrz kodu Node.js).</p>
            </body>
            </html>
        `;
        res.end(html);
    } 
    else if (req.url === '/html-z-pliku') {
        const filePath = path.join(__dirname, 'strona.html');
        
        fs.readFile(filePath, 'utf8', (err, data) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
                res.end('Błąd serwera: Nie można załadować pliku.');
            } else {
                res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
                res.end(data);
            }
        });
    } 
    else {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Błąd 404: Nie znaleziono takiej strony.');
    }
});

server.listen(PORT, () => {
    console.log(`Serwer działa! Otwórz przeglądarkę pod adresem: http://localhost:${PORT}`);
});