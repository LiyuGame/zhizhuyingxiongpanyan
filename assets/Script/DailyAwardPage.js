
const DataStorage = require("./DataStorage");
const AppMain=require("./AppMain");

cc.Class({
    extends: cc.Component,

    properties: {
        contentNode:{
            default:null,
            type:cc.Node
        },

        doubleAwardToggle:{
            default:null,
            type:cc.Toggle
        },

        awardCoinNodes:{
            default:[],
            type:[cc.Node]
        },

        getAwardBtn:{
            default:null,
            type:cc.Button
        },

    },

    onLoad()
    {
        this.dailyAwardLastDate = 0;
        this.dailyAwardDay = -1;
        this.canGetAward=false;
        this.awardValues=[300, 400, 400, 500, 500, 600, 800];

        this.forceOpen=false;

        this.mainMenu=this.node.parent.getComponent("MainMenu");

        this.pageInFade=false;
    },

    start()
    {

    },

    showDailyAwardPanel: function (forceOpen=false)
    {
        if(this.pageInFade)
            return;
        this.getAwardBtn.interactable=true;
        this.forceOpen=forceOpen;
        this.loadDailyAwardData();
        this.doubleAwardToggle.check();
        if (this.dailyAwardLastDate === 0)
        {
            this.show();
            this.canGetAward=true;
            this.updateStateDisplay();
        }
        else
        {
            let now = new Date();
            let nowYear = now.getFullYear();
            let nowMonth = now.getMonth();
            let nowDate = now.getDate();
            let awardDate = new Date(this.dailyAwardLastDate);
            let year = awardDate.getFullYear();
            let month = awardDate.getMonth();
            let date = awardDate.getDate();
            if (year !== nowYear || month !== nowMonth || date !== nowDate)
            {
                this.show();
                this.canGetAward=true;
                this.updateStateDisplay();
            }
            else
            {
                if(forceOpen)
                {
                    this.show();
                    this.canGetAward=false;
                    this.updateStateDisplay();
                }
                else
                {
                    //不显示
                    this.contentNode.active=false;
                    this.canGetAward=false;

                    this.mainMenu.showMainMenu(true);
                }
            }
        }
    },

    updateStateDisplay:function()
    {
        let awardsNode=this.contentNode.getChildByName("awards");
        for(let i=0;i<awardsNode.childrenCount;i++)
        {
            let checkIcon=awardsNode.children[i].getChildByName("iconCheck");
            if(this.dailyAwardDay>=i)
                checkIcon.active=true;
            else
                checkIcon.active=false;
        }

        let awardBtnNode=this.contentNode.getChildByName("getAwardBtn");
        if(this.canGetAward)
        {
            awardBtnNode.children[0].active=true;
            awardBtnNode.children[1].active=false;
        }
        else
        {
            awardBtnNode.children[0].active=false;
            awardBtnNode.children[1].active=true;
        }
    },

    //读取每日奖励最后领取时间
    loadDailyAwardData: function ()
    {
        if (!DataStorage.dataExist("awardData"))
        {
            this.dailyAwardLastDate = 0;
            this.dailyAwardDay = -1;
        }
        else
        {
            let data = DataStorage.load("awardData");
            this.dailyAwardLastDate=data.date;
            this.dailyAwardDay=data.day;
        }
    },

    //保存每日奖励最后领取时间
    saveDailyAwardData: function ()
    {
        this.dailyAwardLastDate = Date.now();
        DataStorage.save("awardData", {date:this.dailyAwardLastDate, day:this.dailyAwardDay});
    },

    show()
    {
        if(this.pageInFade)
            return;
        this.contentNode.active=true;

        this.pageInFade=true;
        this.contentNode.scale=0.4;
        this.contentNode.opacity=0;
        let fade=cc.fadeTo(0.3, 255);
        this.contentNode.runAction(fade);

        let scaleAct = cc.scaleTo(0.3, 1,1).easing(cc.easeBackOut());
        let seq = cc.sequence(scaleAct, cc.callFunc(() =>
        {
            this.pageInFade=false;

        }));

        this.contentNode.runAction(seq);
    },

    hide()
    {
        if(this.pageInFade)
            return;
        this.pageInFade=true;
        let scaleAct = cc.scaleTo(0.3, 0.4,0.4).easing(cc.easeBackIn());
        let seq = cc.sequence(scaleAct, cc.callFunc(() =>
        {
            this.contentNode.active = false;
            if(this.forceOpen)
            {
                this.mainMenu.showMainMenuDirectly();
            }
            else
            {
                this.mainMenu.showMainMenu(true);
            }

            this.pageInFade=false;

        }));

        let fade=cc.fadeTo(0.3, 0);
        this.contentNode.runAction(seq);
        this.contentNode.runAction(fade);
    },

    onGetAwardBtnClicked:function()
    {

        if(this.canGetAward)
        {
            if(this.doubleAwardToggle.isChecked && this.TTGAME)
            {
                //播放视频广告
                AppMain.instance.playVideoAd(()=>{
                    console.log("登录双倍奖励领取");
                    this.getAward(2);
                });
            }
            else
            {
                this.getAward();
            }
        }
    },

    getAward:function (times=1)
    {
        //直接获取
        this.dailyAwardDay++;
        if(this.dailyAwardDay>=this.awardValues.length)
            this.dailyAwardDay=0;
        let awardVal=this.awardValues[this.dailyAwardDay]*times;

        let coinNode=this.mainMenu.coinLabel.node.parent.getChildByName("goldIcon");
        AppMain.instance.addCoin(awardVal,this.awardCoinNodes[this.dailyAwardDay], coinNode);
        this.mainMenu.updateCoinLabel();
        this.saveDailyAwardData();

        this.getAwardBtn.interactable=false;
        this.scheduleOnce(() =>
        {

            this.hide();
        }, 0.8);

        //this.hide();

    }

    // update (dt) {},
});
