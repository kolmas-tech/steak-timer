window.addEventListener("load",()=>{
    var settings;
    const saveSettings=()=>{
        localStorage.setItem("settings",JSON.stringify(settings));
    };
    if(!(settings=JSON.parse(localStorage.getItem("settings")))){
        settings={
            lowDuration:30,
            lid:"lid_off"
        }
        saveSettings();
    }
    const alarmSound=new Audio("sounds/alarm.mp3");
    alarmSound.volume=1;
    alarmSound.loop=true;
    const buttonSound=new Audio("sounds/button.mp3");
    buttonSound.volume=0.4;
    const settingsButton=document.getElementById("settingsButton")
    const settingsDialog=document.getElementById("settingsDialog");
    if(!settingsDialog.showModal){
        settingsDialog.showModal=()=>{
            settingsDialog.style.display="block";
        };
        Array.from(settingsDialog.getElementsByTagName("button")).forEach(btn=>{
            btn.addEventListener("click",()=>{
                settingsDialog.style.display="none";
                settingsDialog.dispatchEvent(new Event("close"));
            });
        });
    }
    const lowDurationInput=document.getElementById("lowDurationInput");
    const lidSelect=document.getElementById("lidSelect");
    lowDurationInput.value=settings.lowDuration;
    lidSelect.value=settings.lid;
    settingsButton.addEventListener("click",()=>{
        buttonSound.play();
        settingsDialog.showModal();
    });
    settingsDialog.addEventListener("close",()=>{
        saveSettings();
    });
    lowDurationInput.addEventListener("change",e=>{
        const newValue=Number(e.target.value);
        if(Number.isNaN(newValue) || newValue<15){
            settings.lowDuration=15;
        }else{
            settings.lowDuration=Math.floor(newValue);
        }
        e.target.value=settings.lowDuration;
    });
    lidSelect.addEventListener("change",e=>{
        settings.lid=e.target.value;
    });
    const licenseButton=document.getElementById("licenseButton");
    const licenseDialog=document.getElementById("licenseDialog");
    if(!licenseDialog.showModal){
        licenseDialog.showModal=()=>{
            licenseDialog.style.display="block";
        };
        Array.from(licenseDialog.getElementsByTagName("button")).forEach(btn=>{
            btn.addEventListener("click",()=>{
                licenseDialog.style.display="none";
                licenseDialog.dispatchEvent(new Event("close"));
            });
        });
    }
    licenseButton.addEventListener("click",()=>{
        buttonSound.play();
        licenseDialog.showModal();
    })
    const remainingTimeTextElement=document.getElementById("remainingTimeText");
    const messageAreaElement=document.getElementById("messageArea");
    const showTimer=(remainingTime)=>{
        const remainingSeconds=Math.ceil(remainingTime/10);
        remainingTimeTextElement.innerText=`${String(Math.floor(remainingSeconds/60)).padStart(2,"0")}:${String(remainingSeconds%60).padStart(2,"0")}`;
    }
    showTimer(0);
    messageAreaElement.innerText=message.preparation;
    const playButton=document.getElementById("playButton");
    playButton.addEventListener("click",()=>{
        var remainingTime=100;
        var phase=cookingPhase.started;
        buttonSound.play();
        var intervalId=setInterval(()=>{
            remainingTime-=1;
            if(remainingTime==99){
                alarmSound.play();
                setTimeout(()=>{
                    alarmSound.pause();
                    alarmSound.currentTime=0;
                    alarmSound.muted=false;
                },500);
                switch(phase){
                    case cookingPhase.started:
                        messageAreaElement.innerText=message["started"];
                        break;
                    case cookingPhase.high_1:
                        messageAreaElement.innerText=message["flip_preparation"];
                        break;
                    case cookingPhase.high_2:
                        messageAreaElement.innerText=message["flip_preparation_low"];
                        break;
                    case cookingPhase.low_1:
                        messageAreaElement.innerText=message["flip_preparation"];
                        break;
                    case cookingPhase.low_2:
                        messageAreaElement.innerText=message["completion_preparation"];
                        break;
                }
            }
            if(remainingTime==0){
                alarmSound.play();
                setTimeout(()=>{
                    alarmSound.pause();
                    alarmSound.currentTime=0;
                    alarmSound.muted=false;
                },500);
                switch(phase){
                    case cookingPhase.started:
                        messageAreaElement.innerText=message["put_meat"];
                        remainingTime=300;
                        break;
                    case cookingPhase.high_1:
                        messageAreaElement.innerText=message["flip_lid_off"];
                        remainingTime=300;
                        break;
                    case cookingPhase.high_2:
                        messageAreaElement.innerText=message["flip_low_"+settings.lid];
                        remainingTime=settings.lowDuration*10;
                        break;
                    case cookingPhase.low_1:
                        messageAreaElement.innerText=message["flip_"+settings.lid];
                        remainingTime=settings.lowDuration*10;
                        break;
                    case cookingPhase.low_2:
                        messageAreaElement.innerText=message["completion"];
                        clearInterval(intervalId);
                        playButton.disabled=false;
                        settingsButton.disabled=false;
                        licenseButton.disabled=false;
                        break;
                }
                phase++;
                setTimeout(()=>messageAreaElement.innerText="",3000);
            }
            showTimer(remainingTime);
        },100);
        alarmSound.play();
        setTimeout(()=>{
            alarmSound.pause();
            alarmSound.currentTime=0;
            alarmSound.muted=false;
        },500);
        playButton.disabled=true;
        settingsButton.disabled=true;
        licenseButton.disabled=true;
    });
});

const message={
    preparation:"フライパン予熱してから開始",
    started:"強火 肉投入準備",
    put_meat:"肉投入",
    flip_preparation:"肉を裏返す準備",
    flip_preparation_low:"弱火変更準備 肉を裏返す準備",
    flip_lid_off:"肉を裏返す",
    flip_lid_on:"蓋開けて肉を裏返す 蓋を戻す",
    flip_low_lid_off:"弱火に変更 肉を裏返す",
    flip_low_lid_on:"弱火に変更 肉を裏返す 蓋をする",
    completion_preparation:"肉取り出し準備",
    completion:"完成 肉を取り出す"
}
const cookingPhase={
    started:0,
    high_1:1,
    high_2:2,
    low_1:3,
    low_2:4,
    completion:5
}