const readline = require('node:readline');
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

let maxScore = 100;
let userScores = [];

function getScoreStatus(score){
    if(score === 1){
        return "Negatywna";
    }else{
        return "Pozytywna";
    }
}

function summaryScores(scores){
    console.log("Podsumowanie Wyników:");
    let totalScore = 0;
    for(let i = 0; i < scores.length; i++){
        let currentScore = scores[i];
        let status = getScoreStatus(currentScore);
        console.log(`Zadanie nr. ${i + 1}: Ocena ${currentScore}, ${status}`);
        totalScore += currentScore;
    }
    let avgScore = totalScore / scores.length;
    if(avgScore < 1.75){
        console.log("Niezdane")
    }else{
        console.log("Zdane");
    }
    console.log(`Średnia ocena z projektów: ${avgScore.toFixed(2)}`);
}


function askForScores(count, current = 0){
    if(current < count){
        rl.question(`Podaj uzyskany procentowy wynik ${current + 1} (0-${maxScore}): `, answer =>{
            let score = parseInt(answer);
            if(!isNaN(score) && score >= 0 && score <= maxScore){
                switch (true){
                    case (score < 50):
                        score = 1;
                        break;
                    case (score >= 50 && score < 60):
                        score = 2;
                        break;
                    case (score >= 60 && score < 75):
                        score = 3;
                        break;
                    case (score >= 75 && score < 90):
                        score = 4;
                        break;
                    case (score >= 90 && score < 97):
                        score = 5;
                        break;
                    case (score >= 97):
                        score = 6;
                        break;
                }
                userScores.push(score);
                askForScores(count, current + 1);
            }else{
                console.log("Podaj procentowy wynik od 0 do 100.");
                askForScores(count, current);
            }
        });
    }else{
        rl.close();
        summaryScores(userScores);
    }
}

rl.question("Ile zadań oceniasz? ", answer=>{
    let count= parseInt(answer);

    if(!isNaN(count) && count > 0){
        askForScores(count);
    }else{
        console.log("Podaj jakas liczbe.");
        rl.close();
    }
});