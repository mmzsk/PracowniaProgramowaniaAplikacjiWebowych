const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 3000;

function send(res, status, contentType, body) {
    res.writeHead(status, { 'Content-Type': `${contentType}; charset=utf-8` });
    res.end(body);
}

const sendText = (res, body, status = 200) => send(res, status, 'text/plain', body);
const sendJson = (res, data) => send(res, 200, 'application/json', JSON.stringify(data));
const sendHtml = (res, html) => send(res, 200, 'text/html', html);

function homePage(req, res) {
    sendText(res, 'Strona główna');
}

function appInfo(req, res) {
    sendJson(res, {
        nazwa: 'Aplikacja Node.js',
        wersja: '1.0.0',
        status: 'Działa poprawnie',
        technologie: ['JavaScript', 'Node.js'],
    });
}

function htmlFromCode(req, res) {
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
    sendHtml(res, html);
}

function htmlFromFile(req, res) {
    const filePath = path.join(__dirname, 'strona.html');

    fs.readFile(filePath, 'utf8', (err, content) => {
        if (err) {
            console.error('Nie udało się wczytać pliku:', err.message);
            return sendText(res, 'Błąd serwera: Nie można załadować pliku.', 500);
        }
        sendHtml(res, content);
    });
}

function getParams(req, res, url) {
    const timestamp = Date.now();
    const params = Object.fromEntries(url.searchParams);

    console.log('Parametry GET:', params);

    const filePath = path.join(__dirname, `params_${timestamp}.json`);

    fs.writeFile(filePath, JSON.stringify(params, null, 2), 'utf8', (err) => {
        if (err) {
            console.error('Nie udało się zapisać pliku:', err.message);
            return sendText(res, 'Błąd serwera: Nie można zapisać pliku.', 500);
        }
        sendJson(res, { ok: 'ok' });
    });
}

function notFound(req, res) {
    sendText(res, 'Błąd 404: Nie znaleziono takiej strony.', 404);
}

const routes = {
    '/': homePage,
    '/glowna': homePage,
    '/dane': appInfo,
    '/html-z-kodu': htmlFromCode,
    '/html-z-pliku': htmlFromFile,
    '/get_params': getParams,
};

const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const handler = routes[url.pathname] || notFound;
    handler(req, res, url);
});

server.listen(PORT, () => {
    console.log(`Serwer działa! Otwórz przeglądarkę pod adresem: http://localhost:${PORT}`);
});