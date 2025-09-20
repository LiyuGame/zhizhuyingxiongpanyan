
import {ApiUrl, GameConfig, GameState} from "./GameDef";
const Game = require("./Game");
const AppMain=require("./AppMain");
cc.Class({
    extends: cc.Component,

    properties: {
        newRecordNode: {
            default: null,
            type: cc.Node
        },

        resultScoreLabel: {
            default: null,
            type: cc.Label
        },

        historyScoreLabel: {
            default: null,
            type: cc.Label
        },

        reliveCoinBtn:{
            default:null,
            type:cc.Node
        },

        reliveVideoBtn:{
            default:null,
            type:cc.Node
        },

        reliveShareBtn:{
            default:null,
            type:cc.Node
        },

        relivePriceLabel:{
            default:null,
            type:cc.Label
        },

        prepareReliveNode:{
            default:null,
            type:cc.Node
        },

        replayBtn:{
            default:null,
            type:cc.Node
        },

        backBtn:{
            default:null,
            type:cc.Node
        },

        videoShareBtn:{
            default:null,
            type:cc.Node
        },

        videoShareBtn2:{
            default:null,
            type:cc.Node
        },

        coinEffectNode:{
            default:null,
            type:cc.Node
        },
    },

    // LIFE-CYCLE CALLBACKS:
    onLoad() {
        this.prepareRelivePanel=this.prepareReliveNode.getComponent("PrepareRelive");
    },

    start() {

    },

    show:function (score)
    {
        AppMain.instance.showBannerAd();
        this.node.active=true;
        this.newRecordNode.active = false;
        this.reliveCoinBtn.active=false;
        this.reliveVideoBtn.active=false;
        this.reliveShareBtn.active=false;
        this.replayBtn.active=true;
        this.backBtn.active=false;

        this.videoShareBtn.active=false;
        this.videoShareBtn2.active=false;
        let now = new Date();
        let nowYear = now.getFullYear();
        let nowMonth = now.getMonth();
        let nowDate = now.getDate();
        let videoShareDate = new Date(AppMain.instance.videoShareDate);
        let year = videoShareDate.getFullYear();
        let month = videoShareDate.getMonth();
        let date = videoShareDate.getDate();
        if (year !== nowYear || month !== nowMonth || date !== nowDate)
        {
            this.videoShareBtn.active=true;
        }
        else
        {
            this.videoShareBtn2.active=true;
        }

        this.resultScoreLabel.string = "" + score;

        this.historyScoreLabel.string = "" + AppMain.instance.bestScore;
        if (score > AppMain.instance.bestScore)
        {
            //新纪录
            //上报
            let val = score - AppMain.instance.bestScore;
            console.log("point val=" + val);
            let data = {
                "points": val,
            };
            AppMain.instance.xmlHttpRequest(ApiUrl.UpdateScoreUrl, data);

            this.newRecordNode.active = true;
            Game.instance.playNewRecordEffect(true);
            AppMain.instance.bestScore = score;
            AppMain.instance.saveDataStorage();
        }

        if(Game.instance.reliveTimes>=2)
        {
            //达到复活次数限制
            this.replayBtn.active=false;
            this.backBtn.active=true;
        }
        else
        {
            let relivePrice=GameConfig.RelivePrice;
            if(Game.instance.reliveTimes>0)
                relivePrice=GameConfig.RelivePrice2;
            if(AppMain.instance.coin>=relivePrice)
            {
                //金币复活
                this.reliveCoinBtn.active=true;
                this.relivePriceLabel.string="x"+relivePrice;
            }
            else
            {
                //视频复活
                this.reliveVideoBtn.active=true;
            }
        }
    },

    onReliveCoinBtnClicked:function()
    {
        let relivePrice=GameConfig.RelivePrice;
        if(Game.instance.reliveTimes>0)
            relivePrice=GameConfig.RelivePrice2;
        if(AppMain.instance.coin>=relivePrice)
        {
            AppMain.instance.addCoin(-relivePrice);
            Game.instance.updateCoinLabel();
            this.prepareRelive();
        }
    },

    onReliveVideoBtnClicked:function()
    {
        AppMain.instance.playVideoAd(()=>{
            console.log("relive video ok");
            this.prepareRelive();
        });
    },

    onVideoShareBtnClicked:function()
    {
        let coinNode=Game.instance.coinLabel.node.parent.getChildByName("goldIcon");
        //console.log("fromnode="+this.coinEffectNode);
        //console.log("toNode="+coinNode);

        if(this.TTGAME)
        {
            AppMain.instance.recorder.shareClip(() =>
            {
                AppMain.instance.addCoin(GameConfig.VideoShareCoinAward, this.coinEffectNode, coinNode);
                Game.instance.updateCoinLabel();
                this.videoShareBtn.active = false;
                //记录视频分享时间
                AppMain.instance.setVideoShareDate(Date.now());

            });
        }
    },

    onVideoShareBtn2Clicked:function()
    {
        if(this.TTGAME)
        {
            AppMain.instance.recorder.shareClip(() =>
            {
                this.videoShareBtn2.active = false;
            });
        }
    },

    prepareRelive:function()
    {
        Game.instance.reliveTimes++;
        this.hide();
        Game.instance.playerRelive();
        this.prepareRelivePanel.show();
    },

    //返回主页
    backToMainMenu:function()
    {
        AppMain.instance.destroyBannerAd();
        cc.director.loadScene("mainMenu",()=>
        {
            AppMain.instance.createBannerAd();
            AppMain.instance.gameState=GameState.MainMenu;
        });
    },

    hide:function ()
    {
        this.node.active=false;
    },


});
