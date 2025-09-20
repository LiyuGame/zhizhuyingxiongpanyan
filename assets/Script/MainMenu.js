import {GameState} from "./GameDef";

const AppMain = require("./AppMain");
const Audio=require("./Audio");
const MainMenu=cc.Class({
    extends: cc.Component,

    properties: {

        logo: {
            default: null,
            type: cc.Node
        },

        endlessModeBtn: {
            default: null,
            type: cc.Node
        },

        rankBtn: {
            default: null,
            type: cc.Node
        },

        signBtn: {
            default: null,
            type: cc.Node
        },

        sndBtn: {
            default: null,
            type: cc.Node
        },

        dailyAwardNode: {
            default: null,
            type: cc.Node
        },

        rankNode: {
            default: null,
            type: cc.Node
        },

        sndSprites: {
            default: [],
            type: [cc.SpriteFrame]
        },

        coinLabel:{
            default:null,
            type:cc.Label
        },
    },

    statics: {
        instance: null
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad()
    {
        this.instance=this;
        this.dailyAwardPage = this.dailyAwardNode.getComponent("DailyAwardPage");
        this.rankPage = this.rankNode.getComponent("RankPanel");
    },

    onDestroy()
    {
        this.instance=null;
    },

    start()
    {
        this.updateSndBtnDisplay();
        this.updateCoinLabel();
        //check dailyAward

        if(!AppMain.instance.dailyAwardChecked)
        {
            AppMain.instance.dailyAwardChecked=true;
            this.dailyAwardPage.showDailyAwardPanel();
        }
        else
        {
            this.showMainMenu(true);
        }
    },

    onEnable()
    {
        this.updateSndBtnDisplay();
    },

    updateCoinLabel:function()
    {
        console.log("updateCoinLabel");
        this.coinLabel.string=""+AppMain.instance.coin;
    },

    showMainMenu: function (show)
    {
        if (show)
        {
            let gameState = AppMain.instance.gameState;
            this.scheduleOnce(() =>
            {
                if (gameState === GameState.MainMenu)
                {
                    this.logo.active = true;
                    this.logo.getComponent(cc.Animation).play();
                }
            }, 0.1);


            this.scheduleOnce(() =>
            {
                if (gameState === GameState.MainMenu)
                {
                    this.endlessModeBtn.active = true;
                    this.endlessModeBtn.getComponent(cc.Animation).play();
                }
            }, 0.25);

            this.scheduleOnce(() =>
            {
                if (gameState === GameState.MainMenu)
                {
                    this.rankBtn.active = true;
                    this.rankBtn.getComponent(cc.Animation).play();
                }
            }, 0.35);

            this.scheduleOnce(() =>
            {
                if (gameState === GameState.MainMenu)
                {
                    this.signBtn.active = true;
                    this.signBtn.getComponent(cc.Animation).play();
                }
            }, 0.45);

            this.scheduleOnce(() =>
            {
                if (gameState === GameState.MainMenu)
                {
                    this.sndBtn.active = true;
                    this.sndBtn.getComponent(cc.Animation).play();
                }
            }, 0.55);
        }
        else
        {
            this.logo.active = false;
            this.endlessModeBtn.active = false;
            this.rankBtn.active = false;
            this.signBtn.active = false;
            this.sndBtn.active = false;
        }
    },

    showMainMenuDirectly: function ()
    {
        this.logo.active = true;
        this.endlessModeBtn.active = true;
        this.rankBtn.active = true;
        this.signBtn.active = true;
        this.sndBtn.active = true;
    },

    onEndlessBtnClicked: function ()
    {
        cc.director.loadScene("game",()=>
        {
            AppMain.instance.hideBannerAd();
            this.gameState=GameState.GameEndless;
        });
    },

    onRankBtnClicked: function ()
    {
        this.showMainMenu(false);
        //this.coinLabel.node.parent.active=false;
        this.rankPage.show();
    },

    onDailyAwardBtnClicked: function ()
    {
        this.showMainMenu(false);
        this.dailyAwardPage.showDailyAwardPanel(true);
    },

    updateSndBtnDisplay: function ()
    {
        let btnSprite = this.sndBtn.getComponent(cc.Sprite);
        if (Audio.instance.sndOn === "on")
        {
            btnSprite.spriteFrame = this.sndSprites[0];
        }
        else
        {
            btnSprite.spriteFrame = this.sndSprites[1];
        }
    },

    onSndBtnClicked: function ()
    {
        if (Audio.instance.sndOn === "on")
        {
            Audio.instance.sndOn = "off";
            //Audio.instance.playBgMusic(false);
        }
        else
        {
            Audio.instance.sndOn = "on";
            //Audio.instance.playBgMusic(true);
        }
        this.updateSndBtnDisplay();
        AppMain.instance.saveDataStorage();
    },

    update (dt) {

    },
});
