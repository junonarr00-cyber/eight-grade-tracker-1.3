// ============================
// EIGHT GRADE TRACKER v3
// MAIN SCRIPT
// ============================



// ============================
// DATA
// ============================


let player = JSON.parse(
    localStorage.getItem("player")
) || {

    level:1,
    xp:0,
    coins:0

};



let book = JSON.parse(
    localStorage.getItem("book")
) || null;



let notes =
localStorage.getItem("notes") || "";





// ============================
// ELEMENTS
// ============================


const levelEl =
document.getElementById("level");


const xpEl =
document.getElementById("xp");


const coinsEl =
document.getElementById("coins");


const xpBar =
document.getElementById("xpBar");






// ============================
// PLAYER
// ============================


function updatePlayer(){


    if(levelEl)
    levelEl.textContent = player.level;


    if(xpEl)
    xpEl.textContent = player.xp;


    if(coinsEl)
    coinsEl.textContent = player.coins;



    if(xpBar)
    xpBar.style.width =
    (player.xp / 10) + "%";



    const charLevel =
    document.getElementById("characterLevel");


    const charCoins =
    document.getElementById("characterCoins");



    if(charLevel)
    charLevel.textContent = player.level;


    if(charCoins)
    charCoins.textContent = player.coins;



    localStorage.setItem(
        "player",
        JSON.stringify(player)
    );


}



function addXP(amount){


    player.xp += amount;


    



    if(player.xp >= 1000){


        player.level++;


        player.xp -=1000;


        player.coins +=100;


        alert("LEVEL UP 🎉");


    }



    updatePlayer();


}





// ============================
// TABS
// ============================

const tabs =
document.querySelectorAll(".tab");

const pages =
document.querySelectorAll(".page");


tabs.forEach((tab,index)=>{

    tab.onclick = ()=>{
      console.log("TAB CLICK:", index);

        tabs.forEach(t =>
            t.classList.remove("active")
        );


        pages.forEach(p =>
            p.classList.remove("active")
        );


        tab.classList.add("active");

        pages[index].classList.add("active");


        // ============================
        // DASHBOARD
        // ============================

        if(index === 0){

            showUpcomingEvents();

            showBook();

            updateReadingInfo();

        }


        // ============================
        // CALENDAR
        // ============================

        if(index === 1){

            createCalendar();

        }


        // ============================
        // STUDY
        // ============================

        if(index === 2){

            showTodayStudy();

            updateDailyQuests();

        }
if(index === 3){

    updateStatistics();

}
    };

});






// ============================
// NOTES
// ============================


const notesBox =
document.getElementById("notes");


const saveNotes =
document.getElementById("saveNotes");



if(notesBox){

    notesBox.value = notes;

}



if(saveNotes){


saveNotes.onclick = ()=>{


localStorage.setItem(
"notes",
notesBox.value
);


alert("Notes saved 📝");


};


}







// ============================
// READING
// ============================


const saveBook =
document.getElementById("saveBook");



function showBook(){


const box =
document.getElementById(
"readingProgress"
);



if(!box)
return;



if(book){


let percent =
Math.floor(
(book.read / book.pages) * 100
);



box.innerHTML = `

<h3>
📖 ${book.title}
</h3>


<p>
${book.read} / ${book.pages} pages
</p>


<div class="bar">

<div style="width:${percent}%"></div>

</div>


<p>
${percent}% completed
</p>


<p>
📅 Test date:
${book.deadline || "not set"}
</p>


<p id="daysLeft">

</p>


<p id="pagesPerDay">

</p>


`;



}
else{


box.innerHTML =
"No book added.";


}


}

function updateReadingInfo(){


const info =
document.getElementById(
"readingInfo"
);



if(!info || !book)
return;
  let today =
new Date()
.toISOString()
.split("T")[0];
 let todayDate = new Date();




if(book.lastReadDate !== today){


book.todayRead = 0;


book.lastReadDate = today;



localStorage.setItem(
"book",
JSON.stringify(book)
);


}






let deadline =
new Date(book.deadline);


let days =
Math.ceil(
(deadline - todayDate) /
(1000*60*60*24)
);



if(days < 1){
days = 1;
}



let remaining =
book.pages - book.read;





if(book.goalDate !== today || !book.dailyGoal){


book.dailyGoal =
Math.ceil(
remaining / days
);







localStorage.setItem(
"book",
JSON.stringify(book)
);


}




let leftToday =
book.dailyGoal - (book.todayRead || 0);



info.innerHTML = `


<p>
🎯 Today's goal:
${book.dailyGoal} pages
</p>


<p>
📖 Read today:
${book.todayRead || 0} / ${book.dailyGoal}
</p>


<p>
${
leftToday > 0
?
"📚 Remaining today: " + leftToday
:
"🔥 Goal completed!"
}

</p>


`;



}





if(saveBook){


saveBook.onclick = ()=>{


book={


title:
document.getElementById("bookTitle").value,


pages:
Number(
document.getElementById("bookPages").value
),


deadline:
document.getElementById("bookDeadline").value,


read:0,


dailyGoal:null,


todayRead:0,

lastReadDate:"",

goalDate:
new Date()
.toISOString()
.split("T")[0]

};

lastPenaltyDate:""

localStorage.setItem(
"book",
JSON.stringify(book)
);



showBook();


createCalendar();


updateReadingInfo();


};


}








const saveReading =
document.getElementById("saveReading");



if(saveReading){


saveReading.onclick = ()=>{


    if(!book){

        alert("Add a book first 📖");

        return;

    }


    let amount =
    Number(
        document.getElementById(
            "pagesReadToday"
        ).value
    );


    if(
        isNaN(amount) ||
        amount <= 0
    ){

        alert("Enter the number of pages read.");

        return;

    }


    // ============================
    // CHECK IF BOOK WAS ALREADY FINISHED
    // ============================

    let wasCompleted =
    book.read >= book.pages;


    // ============================
    // ADD PAGES
    // ============================

    book.read += amount;

    book.todayRead += amount;


    if(book.read > book.pages){

        book.read = book.pages;

    }


    // ============================
    // XP
    // ============================

    let xpPages =
    Math.min(
        amount,
        book.dailyGoal -
        (book.todayRead - amount)
    );


    if(xpPages > 0){

        addXP(xpPages);

    }


    // ============================
    // EXTRA PAGES → COINS
    // ============================

    let extraPages =
    amount - xpPages;


    if(extraPages > 0){

        player.coins +=
        Math.floor(
            extraPages / 5
        );

        updatePlayer();

    }


    // ============================
    // BOOK COMPLETED
    // ============================

    let nowCompleted =
    book.read >= book.pages;


    if(
        nowCompleted &&
        !wasCompleted &&
        !book.completionAwarded
    ){

        book.completionAwarded = true;


        // ============================
        // FINISHED BOOKS
        // ============================

        let finishedBooks =
        Number(
            localStorage.getItem(
                "finishedBooks"
            )
        ) || 0;


        finishedBooks++;


        localStorage.setItem(
            "finishedBooks",
            finishedBooks
        );


        // ============================
        // NEVER LATE
        // ============================

        let today =
        new Date()
        .toISOString()
        .split("T")[0];


        if(
            book.deadline &&
            today <= book.deadline
        ){

            let earlyBooks =
            Number(
                localStorage.getItem(
                    "earlyBooks"
                )
            ) || 0;


            earlyBooks++;


            localStorage.setItem(
                "earlyBooks",
                earlyBooks
            );

        }


        // ============================
        // UPDATE ACHIEVEMENTS
        // ============================

        if(
            typeof checkAchievements ===
            "function"
        ){

            checkAchievements();

        }


        alert(
            "🎉 Book completed!"
        );

    }


    // ============================
    // SAVE BOOK
    // ============================

    localStorage.setItem(
        "book",
        JSON.stringify(book)
    );


    updateReadingInfo();


    document.getElementById(
        "pagesReadToday"
    ).value = "";


    showBook();


};
}

// ============================
// DAILY STUDY
// ============================

let studyData =
JSON.parse(
    localStorage.getItem("studyData")
) || [];


const saveStudy =
document.getElementById("saveStudy");


if(saveStudy){

    saveStudy.onclick = ()=>{

        let today =
        new Date()
        .toISOString()
        .split("T")[0];


        const subjects =
        document.querySelectorAll(".subject");


        let todayStudy =
        studyData.find(
            day => day.date === today
        );


        if(!todayStudy){

            todayStudy = {

                date: today,

                subjects: {}

            };

            studyData.push(
                todayStudy
            );

        }


        subjects.forEach(
            subject => {

                if(subject.checked){

                    let name =
                    subject.value;


                    let input =
                    document.getElementById(
                        "minutes" + name
                    );


                    let minutes =
                    Number(input.value);


                    if(minutes > 0){

                        todayStudy.subjects[name] =
                        (
                            todayStudy.subjects[name]
                            || 0
                        ) + minutes;

                    }

                }

            }
        );


        localStorage.setItem(
            "studyData",
            JSON.stringify(
                studyData
            )
        );


        showTodayStudy();
     

        if(
            typeof updateDailyQuests ===
            "function"
        ){

            updateDailyQuests();

        }


        subjects.forEach(
            subject => {

                subject.checked = false;

            }
        );


        document.querySelectorAll(
            "#studySubjects input[type='number']"
        )
        .forEach(
            input => {

                input.value = "";

            }
        );


        alert(
            "📚 Today's study saved!"
        );

    };

}


// ============================
// SHOW TODAY STUDY
// ============================

function showTodayStudy(){

    const box =
    document.getElementById(
        "studySummary"
    );


    if(!box){

        return;

    }


    let today =
    new Date()
    .toISOString()
    .split("T")[0];


    let todayData =
    studyData.find(
        day => day.date === today
    );


    if(!todayData){

        box.innerHTML =
        "No study saved today 📚";

        return;

    }


    let total = 0;

    let text = "";


    for(
        let subject
        in todayData.subjects
    ){

        let minutes =
        Number(
            todayData.subjects[subject]
        ) || 0;


        total += minutes;


        text += `
        <p>
        📘 ${subject}: ${minutes} min
        </p>
        `;

    }


    box.innerHTML = `

    <h3>
    📊 Today's study
    </h3>

    ${text}

    <p>
    ⏱ Total: ${total} minutes
    </p>

    `;

}
// ============================
// SLEEP SCORE
// ============================

const saveSleep =
document.getElementById("saveSleep");


if(saveSleep){

    saveSleep.onclick = ()=>{

        let score =
        Number(
            document.getElementById("sleepScore").value
        );


        if(
            isNaN(score) ||
            score < 0 ||
            score > 100
        ){

            alert("Enter a Sleep Score from 0 to 100.");

            return;

        }


        let today =
        new Date()
        .toISOString()
        .split("T")[0];


        let sleepData =
        JSON.parse(
            localStorage.getItem("sleepData")
        ) || [];


        let existing =
        sleepData.find(
            day => day.date === today
        );


        let penalty = 0;


        if(!existing){

            if(score < 80){

                if(score >= 70){
                    penalty = 2;
                }
                else if(score >= 60){
                    penalty = 4;
                }
                else if(score >= 50){
                    penalty = 6;
                }
                else if(score >= 40){
                    penalty = 8;
                }
                else{
                    penalty = 10;
                }

            }


            if(penalty > 0){

                player.coins =
                Math.max(
                    0,
                    player.coins - penalty
                );

                updatePlayer();

            }


            sleepData.push({

                date: today,
                score: score

            });

        }
        else{

            existing.score = score;

        }


        localStorage.setItem(
            "sleepData",
            JSON.stringify(sleepData)
        );


        let penaltyText;


        if(score >= 80){

            penaltyText =
            "✨ No coin penalty!";

        }
        else{

            penaltyText =
            `🪙 Sleep penalty: -${penalty} coins`;

        }


        document.getElementById(
            "sleepResult"
        ).innerHTML = `

        <p>
        😴 Sleep Score: ${score}/100
        </p>

        <p>
        ${penaltyText}
        </p>

        `;


        document.getElementById(
            "sleepScore"
        ).value = "";

    };

}
// ============================
// PHYSICAL ACTIVITY
// ============================

const saveActivity =
document.getElementById("saveActivity");


if(saveActivity){

    saveActivity.onclick = ()=>{

        let calories =
        Number(
            document.getElementById(
                "activityCalories"
            ).value
        );


        if(
            isNaN(calories) ||
            calories < 0
        ){

            alert("Enter your active calories.");

            return;

        }


        let today =
        new Date()
        .toISOString()
        .split("T")[0];


        let activityData =
        JSON.parse(
            localStorage.getItem(
                "activityData"
            )
        ) || [];


        let existing =
        activityData.find(
            day => day.date === today
        );


        let goal = 300;


        // ============================
        // FIRST SAVE
        // ============================

    if(!existing){

    let goalCompleted =
    calories >= goal;


    let xpEarned = 0;


    // ============================
    // XP ZA OSIĄGNIĘCIE CELU
    // ============================

    if(goalCompleted){

        xpEarned =
        10 +
        Math.floor(
            (calories - goal) / 20
        ) * 2;


        addXP(xpEarned);

    }


    activityData.push({

        date: today,

        calories: calories,

        goalCompleted: goalCompleted,

        xpEarned: xpEarned

    });

}


// ============================
// UPDATE TODAY
// ============================

else{

    let oldCalories =
    existing.calories;


    let oldXP =
    existing.xpEarned || 0;


    existing.calories =
    calories;


    existing.goalCompleted =
    calories >= goal;


    let newXP = 0;


    if(calories >= goal){

        newXP =
        10 +
        Math.floor(
            (calories - goal) / 20
        ) * 2;

    }


    // Dodajemy tylko różnicę XP

    let xpDifference =
    newXP - oldXP;


    if(xpDifference > 0){

        addXP(xpDifference);

    }


    existing.xpEarned =
    newXP;

}


// ============================
// SAVE
// ============================

localStorage.setItem(
    "activityData",
    JSON.stringify(activityData)
);


// ============================
// DISPLAY
// ============================

let result =
document.getElementById(
    "activityResult"
);


if(calories >= goal){

    let extraCalories =
    calories - goal;


    let extraXP =
    Math.floor(
        extraCalories / 20
    ) * 2;


    result.innerHTML = `

    <p>
    🏃 ${calories} active kcal
    </p>

    <p>
    🎯 Goal: ${goal} kcal
    </p>

    <p>
    🔥 Goal completed!
    </p>

    <p>
    ⭐ XP earned:
    ${10 + extraXP}
    </p>

    `;

}
else{

    let remaining =
    goal - calories;


    result.innerHTML = `

    <p>
    🏃 ${calories} active kcal
    </p>

    <p>
    🎯 Goal: ${goal} kcal
    </p>

    <p>
    📚 ${remaining} kcal remaining
    </p>

    `;

}


document.getElementById(
    "activityCalories"
).value = "";

};

}
// ============================
// REAL CALENDAR
// ============================


let calendarDate = new Date();



const monthName =
document.getElementById("monthName");


const calendar =
document.getElementById("calendar");



const prevMonth =
document.getElementById("prevMonth");


const nextMonth =
document.getElementById("nextMonth");





// ============================
// CALENDAR EVENTS
// ============================

let calendarEvents =
JSON.parse(
    localStorage.getItem("calendarEvents")
) || {};


// ============================
// CREATE CALENDAR
// ============================

function createCalendar(){

    if(!calendar)
        return;


    calendar.innerHTML = "";


    let year =
    calendarDate.getFullYear();


    let month =
    calendarDate.getMonth();


    let months = [

        "Styczeń",
        "Luty",
        "Marzec",
        "Kwiecień",
        "Maj",
        "Czerwiec",
        "Lipiec",
        "Sierpień",
        "Wrzesień",
        "Październik",
        "Listopad",
        "Grudzień"

    ];


    monthName.textContent =
    months[month] + " " + year;


    let firstDay =
    new Date(
        year,
        month,
        1
    ).getDay();


    let days =
    new Date(
        year,
        month + 1,
        0
    ).getDate();


    // niedziela = 0
    // zmieniamy na poniedziałek = 0

    firstDay =
    firstDay === 0
    ?
    6
    :
    firstDay - 1;


    // ============================
    // EMPTY DAYS
    // ============================

    for(
        let i = 0;
        i < firstDay;
        i++
    ){

        let empty =
        document.createElement("div");

        empty.className =
        "day empty";

        calendar.appendChild(
            empty
        );

    }


    // ============================
    // DAYS
    // ============================

    for(
        let i = 1;
        i <= days;
        i++
    ){

        let day =
        document.createElement("div");


        day.className =
        "day";


        let date =
        `${year}-${String(month+1).padStart(2,"0")}-${String(i).padStart(2,"0")}`;


        // ============================
        // DAY TEXT
        // ============================

        day.textContent = i;


        // ============================
        // BOOK DEADLINE
        // ============================

        if(
            book &&
            book.deadline === date
        ){

            day.classList.add(
                "event"
            );

            day.textContent =
            i + " 📖";

        }


        // ============================
        // CUSTOM EVENT
        // ============================

        if(
            calendarEvents[date]
        ){

            day.classList.add(
                "has-event"
            );

            if(
                !(book && book.deadline === date)
            ){

                day.textContent =
                i + " 📝";

            }

        }


        // ============================
        // NORMAL CLICK
        // ============================

        day.onclick = ()=>{

            showSelectedDay(
                date
            );

        };


        // ============================
        // LONG PRESS
        // ============================

        let pressTimer = null;


        day.addEventListener(
            "touchstart",
            function(){

                pressTimer =
                setTimeout(
                    ()=>{

                        addCalendarEvent(
                            date
                        );

                    },
                    600
                );

            },
            {
                passive: true
            }
        );


        day.addEventListener(
            "touchend",
            function(){

                clearTimeout(
                    pressTimer
                );

            }
        );


        day.addEventListener(
            "touchmove",
            function(){

                clearTimeout(
                    pressTimer
                );

            }
        );


        // ============================
        // RIGHT CLICK - COMPUTER
        // ============================

        day.addEventListener(
            "contextmenu",
            function(event){

                event.preventDefault();

                addCalendarEvent(
                    date
                );

            }
        );


        calendar.appendChild(
            day
        );

    }

}



// ============================
// SHOW SELECTED DAY
// ============================

function showSelectedDay(
    date
){

    const selected =
    document.getElementById(
        "selectedDay"
    );


    if(!selected)
        return;


    let content = "";


    // BOOK

    if(
        book &&
        book.deadline === date
    ){

        content +=
        `📖 ${book.title}`;

    }


    // CUSTOM EVENT

    if(
        calendarEvents[date]
    ){

        if(content !== "")
            content += "<br><br>";


        content +=
        `📝 ${calendarEvents[date]}`;

    }


    if(content === ""){

        content =
        "Brak wydarzeń";

    }


    selected.innerHTML = `

        <h3>
        ${date}
        </h3>

        <p>
        ${content}
        </p>

    `;

}



// ============================
// ADD CALENDAR EVENT
// ============================

function addCalendarEvent(
    date
){

    let existing =
    calendarEvents[date]
    || "";


    let eventText =
    prompt(
        "📝 Add event:",
        existing
    );


    if(
        eventText === null
    ){

        return;

    }


    eventText =
    eventText.trim();


    if(
        eventText === ""
    ){

        return;

    }


    calendarEvents[date] =
    eventText;


    localStorage.setItem(
        "calendarEvents",
        JSON.stringify(
            calendarEvents
        )
    );


    
  createCalendar();
  
showUpcomingEvents();

    showSelectedDay(
        date
    );

}



// ============================
// PREVIOUS MONTH
// ============================

if(prevMonth){

    prevMonth.onclick = ()=>{

        calendarDate.setMonth(
            calendarDate.getMonth() - 1
        );

        createCalendar();

    };

}



// ============================
// NEXT MONTH
// ============================

if(nextMonth){

    nextMonth.onclick = ()=>{

        calendarDate.setMonth(
            calendarDate.getMonth() + 1
        );

        createCalendar();

    };

}
// ============================
// RESET
// ============================


const reset =
document.getElementById("resetSave");


if(reset){

reset.onclick = ()=>{

localStorage.clear();

alert("Everything reset ✨");

};

}





// ============================
// DAILY QUESTS
// ============================

function updateDailyQuests(){

    const quests =
    document.getElementById("dailyQuests");


    if(!quests)
    return;


    let today =
    new Date()
    .toISOString()
    .split("T")[0];


    // ============================
    // STUDY DATA
    // ============================

    let studyData =
    JSON.parse(
        localStorage.getItem("studyData")
    ) || [];


    let todayStudy =
    studyData.find(
        day => day.date === today
    );


    let studyMinutes = 0;


    if(todayStudy){

        Object.values(
            todayStudy.subjects || {}
        ).forEach(
            minutes => {

                studyMinutes +=
                Number(minutes) || 0;

            }
        );

    }


    // ============================
    // SLEEP DATA
    // ============================

    let sleepData =
    JSON.parse(
        localStorage.getItem("sleepData")
    ) || [];


    let todaySleep =
    sleepData.find(
        day => day.date === today
    );


    let sleepScore =
    todaySleep
    ?
    Number(todaySleep.score)
    :
    0;


    // ============================
    // MANUAL QUESTS
    // ============================

    let questData =
    JSON.parse(
        localStorage.getItem("dailyQuestData")
    ) || {};


    if(!questData[today]){

        questData[today] = {

            breathing: false,

            affirmation: false

        };

        localStorage.setItem(
            "dailyQuestData",
            JSON.stringify(questData)
        );

    }


    let breathing =
    questData[today].breathing;


    let affirmation =
    questData[today].affirmation;


    // ============================
    // DISPLAY
    // ============================

    quests.innerHTML = `

    <div class="quest">

        <p>
        ${studyMinutes >= 15 ? "✅" : "⬜"}
        📚 Study for a total of 15 minutes.
        </p>

        <small>
        ${studyMinutes}/15 minutes
        </small>

    </div>


    <div class="quest">

        <p>
        ${sleepScore >= 90 ? "✅" : "⬜"}
        😴 Achieve 90 points of sleep score.
        </p>

        <small>
        ${sleepScore}/90
        </small>

    </div>


    <div class="quest">

        <p>
        ${breathing ? "✅" : "⬜"}
        🧘 Focus on your breath for one minute.
        </p>

        <button
        id="breathingQuest"
        ${breathing ? "disabled" : ""}
        >

        ${breathing ? "Completed" : "Complete"}

        </button>

    </div>


    <div class="quest">

        <p>
        ${affirmation ? "✅" : "⬜"}
        🪞 Tell yourself in the morning in front of the mirror:
        "I can do this, I am strong, I look great."

        </p>

        <button
        id="affirmationQuest"
        ${affirmation ? "disabled" : ""}
        >

        ${affirmation ? "Completed" : "Complete"}

        </button>

    </div>

    `;


    // ============================
    // BREATHING BUTTON
    // ============================

    const breathingButton =
    document.getElementById(
        "breathingQuest"
    );


    if(breathingButton){

        breathingButton.onclick = ()=>{

            questData[today].breathing =
            true;


            localStorage.setItem(
                "dailyQuestData",
                JSON.stringify(questData)
            );


            updateDailyQuests();

        };

    }


    // ============================
    // AFFIRMATION BUTTON
    // ============================

    const affirmationButton =
    document.getElementById(
        "affirmationQuest"
    );


    if(affirmationButton){

        affirmationButton.onclick = ()=>{

            questData[today].affirmation =
            true;


            localStorage.setItem(
                "dailyQuestData",
                JSON.stringify(questData)
            );


            updateDailyQuests();

        };

    }
    // ============================
    // PERFECT DAY
    // ============================

    let perfectDay =
    studyMinutes >= 15 &&
    sleepScore >= 90 &&
    questData[today].breathing === true &&
    questData[today].affirmation === true;


    if(perfectDay){

        questData[today].perfectDay = true;


        localStorage.setItem(
            "dailyQuestData",
            JSON.stringify(questData)
        );


        let achievementData =
        getAchievementData();


        achievementData.perfectDay = true;


        saveAchievementData(
            achievementData
        );


        // ============================
        // UPDATE PERFECT DAY STREAK
        // ============================

        let lastPerfectDay =
        localStorage.getItem(
            "lastPerfectDay"
        );


        let streak =
        Number(
            localStorage.getItem(
                "perfectDayStreak"
            )
        ) || 0;


        if(lastPerfectDay !== today){

            let yesterday =
            new Date();


            yesterday.setDate(
                yesterday.getDate() - 1
            );


            let yesterdayString =
            yesterday
            .toISOString()
            .split("T")[0];


            if(
                lastPerfectDay ===
                yesterdayString
            ){

                streak++;

            }
            else{

                streak = 1;

            }


            localStorage.setItem(
                "perfectDayStreak",
                streak
            );


            localStorage.setItem(
                "lastPerfectDay",
                today
            );

        }


        // Sprawdź Veteran / First Steps

        if(
            typeof checkAchievements ===
            "function"
        ){

            checkAchievements();

        }

    }
}
// ============================
// ACHIEVEMENTS
// ============================

const achievementData =
JSON.parse(
    localStorage.getItem("achievementData")
) || {};



function getAchievementData(){

    return JSON.parse(
        localStorage.getItem(
            "achievementData"
        )
    ) || {};

}



function saveAchievementData(data){

    localStorage.setItem(
        "achievementData",
        JSON.stringify(data)
    );

}



// ============================
// ACHIEVEMENT LIST
// ============================

const achievements = [

    {
        id: "firstSteps",
        name: "🌱 First Steps",
        description:
        "Complete 3 Perfect Days in a row."
    },


    {
        id: "levelUp",
        name: "⬆️ Level Up",
        description:
        "Reach player level 2."
    },


    {
        id: "perfectDay",
        name: "✨ Perfect Day",
        description:
        "Complete all 4 Daily Quests in one day."
    },


    {
        id: "bookworm",
        name: "📖 Bookworm",
        description:
        "Finish 1 book."
    },


    {
        id: "readingMachine",
        name: "📚 Reading Machine",
        description:
        "Finish 5 books."
    },


    {
        id: "neverLate",
        name: "⏰ Never Late",
        description:
        "Finish 3 books before their deadlines."
    },


    {
        id: "richKid",
        name: "💰 Rich Kid",
        description:
        "Have 400 coins."
    },


    {
        id: "veteran1",
        name: "🎖️ Veteran I",
        description:
        "Complete Perfect Days for 7 days in a row."
    },


    {
        id: "veteran2",
        name: "🎖️ Veteran II",
        description:
        "Complete Perfect Days for 14 days in a row."
    },


    {
        id: "veteran3",
        name: "🎖️ Veteran III",
        description:
        "Complete Perfect Days for 21 days in a row."
    },


    {
        id: "veteran4",
        name: "🎖️ Veteran IV",
        description:
        "Complete Perfect Days for 28 days in a row."
    }

];



// ============================
// SUBJECT ACHIEVEMENTS
// ============================

const subjectAchievements = {

    Biology: "🧬 Biologist",

    Math: "📐 Mathematician",

    Physics: "⚛️ Physicist",

    Chemistry: "🧪 Chemist",

    Polish: "📚 Polish Scholar",

    English: "🇬🇧 English Scholar",

    German: "🇩🇪 German Scholar",

    History: "🏛️ Historian",

    Geography: "🌍 Geographer",

    Civics: "⚖️ Civic Scholar",

    IT: "💻 IT Specialist"

};



// ============================
// CHECK ACHIEVEMENTS
// ============================

function checkAchievements(){

    let data =
    getAchievementData();


    // ============================
    // PLAYER LEVEL
    // ============================

    if(
        typeof player !== "undefined" &&
        player.level >= 2
    ){

        data.levelUp = true;

    }


    // ============================
    // COINS
    // ============================

    if(
        typeof player !== "undefined" &&
        player.coins >= 400
    ){

        data.richKid = true;

    }


    // ============================
    // BOOKS
    // ============================

    let finishedBooks =
    Number(
        localStorage.getItem(
            "finishedBooks"
        )
    ) || 0;


    if(finishedBooks >= 1){

        data.bookworm = true;

    }


    if(finishedBooks >= 5){

        data.readingMachine = true;

    }


    // ============================
    // NEVER LATE
    // ============================

    let earlyBooks =
    Number(
        localStorage.getItem(
            "earlyBooks"
        )
    ) || 0;


    if(earlyBooks >= 3){

        data.neverLate = true;

    }


    // ============================
    // PERFECT DAY / VETERAN
    // ============================

    let streak =
    Number(
        localStorage.getItem(
            "perfectDayStreak"
        )
    ) || 0;


    if(streak >= 3){

        data.firstSteps = true;

    }


    if(streak >= 7){

        data.veteran1 = true;

    }


    if(streak >= 14){

        data.veteran2 = true;

    }


    if(streak >= 21){

        data.veteran3 = true;

    }


    if(streak >= 28){

        data.veteran4 = true;

    }


    saveAchievementData(data);


    showAchievements();

}



// ============================
// SHOW ACHIEVEMENTS
// ============================

function showAchievements(){

    const box =
    document.getElementById(
        "achievements"
    );


    if(!box)
    return;


    let data =
    getAchievementData();


    let html = "";


    achievements.forEach(
        achievement => {

            let unlocked =
            data[
                achievement.id
            ] === true;


            html += `

            <div class="achievement">

                <h3>
                ${unlocked ? "🏆" : "🔒"}
                ${achievement.name}
                </h3>

                <p>
                ${achievement.description}
                </p>

                <p>
                ${
                    unlocked
                    ? "✅ Unlocked"
                    : "🔒 Locked"
                }
                </p>

            </div>

            `;

        }
    );



    // ============================
    // SUBJECT ACHIEVEMENTS
    // ============================

    let studyData =
    JSON.parse(
        localStorage.getItem(
            "studyData"
        )
    ) || [];


    let subjectTotals = {};


    studyData.forEach(
        day => {

            Object.entries(
                day.subjects || {}
            ).forEach(
                ([subject, minutes]) => {

                    subjectTotals[subject] =
                    (
                        subjectTotals[subject]
                        || 0
                    ) +
                    Number(minutes || 0);

                }
            );

        }
    );



    Object.entries(
        subjectAchievements
    ).forEach(
        ([subject, title]) => {

            let minutes =
            subjectTotals[subject]
            || 0;


            let level =
            Math.floor(
                minutes / 120
            );


            if(level < 1)
            return;


            html += `

            <div class="achievement">

                <h3>
                ${title} ${toRoman(level)}
                </h3>

                <p>
                ${minutes} minutes studied
                </p>

                <p>
                🏆 Level ${level}
                </p>

            </div>

            `;

        }
    );



    box.innerHTML =
    html;

}



// ============================
// ROMAN NUMBERS
// ============================

function toRoman(number){

    const values = [

        [1000,"M"],
        [900,"CM"],
        [500,"D"],
        [400,"CD"],
        [100,"C"],
        [90,"XC"],
        [50,"L"],
        [40,"XL"],
        [10,"X"],
        [9,"IX"],
        [5,"V"],
        [4,"IV"],
        [1,"I"]

    ];


    let result = "";


    values.forEach(
        ([value, symbol]) => {

            while(
                number >= value
            ){

                result += symbol;

                number -= value;

            }

        }
    );


    return result;

}
// ============================
// START
// ============================


document.addEventListener(
"DOMContentLoaded",
()=>{

updatePlayer();

showBook();

createCalendar();

updateReadingInfo();

showTodayStudy();
  
updateDailyQuests();
  checkAchievements();
});

// ============================
// SHOW TODAY STUDY
// ============================


function showTodayStudy(){


const box =
document.getElementById(
"studySummary"
);



if(!box)
return;



let today =
new Date()
.toISOString()
.split("T")[0];



let todayData =
studyData.find(
day => day.date === today
);



if(!todayData){


box.innerHTML =
"No study saved today 📚";


return;

}



let total = 0;


let text = "";



for(let subject in todayData.subjects){


let minutes =
todayData.subjects[subject];


total += minutes;



text += `

<p>
📘 ${subject}: ${minutes} min
</p>

`;



}



box.innerHTML = `

<h3>
📊 Today's study
</h3>

${text}

<p>
⏱ Total:
${total} minutes
</p>

`;



}
// ============================
// UPCOMING EVENTS
// ============================

function showUpcomingEvents(){

    const box =
    document.getElementById(
        "upcomingEvents"
    );

    if(!box)
        return;


    const events =
    JSON.parse(
        localStorage.getItem(
            "calendarEvents"
        )
    ) || {};


    const today =
    new Date();

    today.setHours(
        0,0,0,0
    );


    let upcoming = [];


    Object.keys(events).forEach(
        date => {

            const eventDate =
            new Date(
                date + "T00:00:00"
            );


            eventDate.setHours(
                0,0,0,0
            );


            const difference =
            Math.round(
                (
                    eventDate.getTime()
                    -
                    today.getTime()
                )
                /
                86400000
            );


            if(difference >= 0){

                upcoming.push({

                    date: date,

                    text:
                    events[date],

                    days:
                    difference

                });

            }

        }
    );


    // ============================
    // SORT
    // ============================

    upcoming.sort(
        (a,b) =>
        a.date.localeCompare(
            b.date
        )
    );


    // ============================
    // THREE CLOSEST
    // ============================

    upcoming =
    upcoming.slice(
        0,
        3
    );


    if(
        upcoming.length === 0
    ){

        box.innerHTML =
        "<p>No upcoming events.</p>";

        return;

    }


    let html = "";


    upcoming.forEach(
        event => {

            const date =
            new Date(
                event.date +
                "T00:00:00"
            );


            const formattedDate =
            date.toLocaleDateString(
                "en-US",
                {
                    month: "long",
                    day: "numeric",
                    year: "numeric"
                }
            );


            let countdown;


            if(
                event.days === 0
            ){

                countdown =
                "📍 Today";

            }
            else if(
                event.days === 1
            ){

                countdown =
                "⏳ Tomorrow";

            }
            else{

                countdown =
                `⏳ In ${event.days} days`;

            }


            html += `

            <div class="upcoming-event">

                <h3>
                📝 ${event.text}
                </h3>

                <p>
                📅 ${formattedDate}
                </p>

                <p>
                ${countdown}
                </p>

            </div>

            `;

        }
    );


    box.innerHTML =
    html;

}
// ============================
// STATISTICS
// ============================

function updateStatistics(){

    // ============================
    // STUDY TIME
    // ============================

    const studyBox =
    document.getElementById(
        "studyStatistics"
    );


    if(studyBox){

        let studyData =
        JSON.parse(
            localStorage.getItem(
                "studyData"
            )
        ) || [];


        let totals = {};

        let totalMinutes = 0;


        studyData.forEach(day => {

            const subjects =
            day.subjects || {};


            Object.entries(subjects).forEach(
                ([subject, minutes]) => {

                    minutes =
                    Number(minutes) || 0;


                    totals[subject] =
                    (
                        totals[subject] || 0
                    ) + minutes;


                    totalMinutes +=
                    minutes;

                }
            );

        });


        let studyHTML = "";


        Object.entries(totals)
        .sort(
            (a,b) => b[1] - a[1]
        )
        .forEach(
            ([subject, minutes]) => {

                let hours =
                Math.floor(
                    minutes / 60
                );


                let mins =
                minutes % 60;


                let timeText;


                if(hours > 0){

                    timeText =
                    `${hours}h ${mins}m`;

                }
                else{

                    timeText =
                    `${mins}m`;

                }


                studyHTML += `

                <p>
                📘 ${subject}:
                <strong>${timeText}</strong>
                </p>

                `;

            }
        );


        if(totalMinutes === 0){

            studyBox.innerHTML =
            "No study data yet.";

        }
        else{

            let totalHours =
            Math.floor(
                totalMinutes / 60
            );


            let totalMins =
            totalMinutes % 60;


            studyBox.innerHTML = `

            ${studyHTML}

            <hr>

            <p>
            ⏱ Total study time:
            <strong>
            ${totalHours}h ${totalMins}m
            </strong>
            </p>

            `;

        }

    }


    // ============================
    // WELL BEING
    // ============================

    const wellBeingBox =
    document.getElementById(
        "wellBeingStatistics"
    );


    if(wellBeingBox){

        // ============================
        // SLEEP
        // ============================

        let sleepData =
        JSON.parse(
            localStorage.getItem(
                "sleepData"
            )
        ) || [];


        let sleepTotal = 0;


        sleepData.forEach(day => {

            sleepTotal +=
            Number(day.score) || 0;

        });


        let averageSleep = 0;


        if(sleepData.length > 0){

            averageSleep =
            Math.round(
                sleepTotal /
                sleepData.length
            );

        }


        // ============================
        // ACTIVITY
        // ============================

        let activityData =
        JSON.parse(
            localStorage.getItem(
                "activityData"
            )
        ) || [];


        let caloriesTotal = 0;


        activityData.forEach(day => {

            caloriesTotal +=
            Number(day.calories) || 0;

        });


        let averageCalories = 0;


        if(activityData.length > 0){

            averageCalories =
            Math.round(
                caloriesTotal /
                activityData.length
            );

        }


        if(
            sleepData.length === 0 &&
            activityData.length === 0
        ){

            wellBeingBox.innerHTML =
            "No well being data yet.";

        }
        else{

            wellBeingBox.innerHTML = `

            <p>
            😴 Average Sleep Score:
            <strong>
            ${averageSleep}/100
            </strong>
            </p>

            <p>
            🏃 Average Active Calories:
            <strong>
            ${averageCalories} kcal
            </strong>
            </p>

            `;

        }

    }


    // ============================
    // READING
    // ============================

    const readingBox =
    document.getElementById(
        "readingStatistics"
    );


    if(readingBox){

        let finishedBooks =
        Number(
            localStorage.getItem(
                "finishedBooks"
            )
        ) || 0;


        let pagesRead = 0;


        let savedBook =
        JSON.parse(
            localStorage.getItem(
                "book"
            )
        );


        if(savedBook){

            pagesRead =
            Number(
                savedBook.read
            ) || 0;

        }


        readingBox.innerHTML = `

        <p>
        📄 Pages read:
        <strong>
        ${pagesRead}
        </strong>
        </p>

        <p>
        📚 Books finished:
        <strong>
        ${finishedBooks}
        </strong>
        </p>

        `;

    }

}