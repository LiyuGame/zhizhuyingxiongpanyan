import {GamePlatform, Language, GameConfig, GameState,AdKey,ApiUrl} from "./GameDef";
import VideoRecord from "./VideoRecord";
import Platform from "./Platform";

const DataStorage = require("./DataStorage");
const Audio=require("./Audio");

const AppMain = cc.Class({
    extends: cc.Component,

    properties: {
        platformName: {
            default: GamePlatform.Normal,
            type: cc.Enum(GamePlatform)
        },

        language: {
            default: Language.ZH,
            type: cc.Enum(Language)
        },

        coinPrefab:{
            default:null,
            type:cc.Prefab
        },
    },

    statics: {
        instance: null
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad()
    {
        AppMain.instance = this;
        cc.game.addPersistRootNode(this.node);

        this.screenSize = cc.view.getVisibleSize();
        this.designResolutionWidth = cc.Canvas.instance.designResolution.width;
        console.log("screen width=" + this.screenSize.width + " height=" + this.screenSize.height);
        console.log("design resolution width=" + this.designResolutionWidth);
        this.screenHalfWidth = this.screenSize.width * 0.5;
        this.screenHalfHeight = this.screenSize.height * 0.5;

        this.gameState = GameState.MainMenu;
        this.gameStarted = false;

        this.TTGAME = false;

        this.firstPlay = false;
        this.bestScore = 0;
        this.nickName = "";
        this.avatarUrl = "";
        this.coin = GameConfig.DefaultCoinNum;
        this.videoShareDate=0;

        this.videoAdCallback=null;

        this.dailyAwardChecked=false;

        this.platformOnLoad();
    },

    xmlHttpRequest: function (url, data)
    {
        let request = cc.loader.getXMLHttpRequest();
        request.open("POST", url, true);
        //request.setRequestHeader("Content-Type", "text/plain;charset=UTF-8");
        request.setRequestHeader("Content-Type", "application/x-www-form-urlencoded");
        request.setRequestHeader("Miniuid", AppMain.instance.platform.uid);
        request.onreadystatechange = function ()
        {
            if (request.readyState === 4 && (request.status >= 200 && request.status < 300))
            {
                let res = request.responseText;
                console.log("XMLHttpRequest status=" + request.status + " res=" + request.responseText);
            }
        };
        let strData = JSON.stringify(data);
        request.send(strData);
    },

    //运行环境确定
    decidePlatform: function ()
    {

    },

    //平台相关的OnLoad
    platformOnLoad: function ()
    {
        this.platform = new Platform();
        this.platform.uidCheck();
        this.recorder = null;
        this.videoAd=null;
        this.bannerAd=null;

        //console.log("plat="+this.platformName+" tt="+GamePlatform.TTGAME);

        //if (this.platformName === GamePlatform.TTGAME)
        if(this.TTGAME)
        {

        }
    },

    //播放视频广告
    playVideoAd:function(callback)
    {
        if(this.TTGAME)
        {
            if (this.videoAd === null || this.videoAd === undefined)
                this.videoAd = tt.createRewardedVideoAd({adUnitId: AdKey.videoAd});
            this.videoAdCallback = callback;
            this.videoAd.show()
                .then(() =>
                {
                    console.log('广告显示成功');
                })
                .catch(err =>
                {
                    console.log('广告组件出现问题', err);
                    // 可以手动加载一次
                    videoAd.load()
                        .then(() =>
                        {
                            console.log('手动加载成功');
                        });
                });
        }
    },

    //创建BannerAd
    createBannerAd:function()
    {
        if (cc.sys.WECHAT_GAME !== cc.sys.platform) {
            return;
        }
        
        if(this.bannerAd!==null)
        {
            this.bannerAd.destroy();
            this.bannerAd=null;
        }

        this.bannerAd = tt.createBannerAd({
            adUnitId:AdKey.bannerAd,
            style: {
                left: 0,
                top: 0,
                width: 300,
            }
        });


        // if(this.bannerAd===null)
        //     console.log("BANNERAD IS NULL");
        // if(this.bannerAd===undefined)
        //     console.log("BANNER IS UNDEFINED");
        if (!this.bannerAd) {
            console.log("BANNER IS UNDEFINED");
            return;
        }

        let sysInfo = tt.getSystemInfoSync();
        let sw = sysInfo.screenWidth / 2;
        let sh = sysInfo.screenHeight;
        this.bannerAd.onResize(size => {
            let height=size.width*9/16;
            this.bannerAd.style.left = sw - size.width / 2 ;
            this.bannerAd.style.top = sh - height + 10;
            console.log("size width="+size.width);
            console.log("size height="+height);
            console.log("ad resize left="+this.bannerAd.style.left+" top="+this.bannerAd.style.top);

            this.bannerAd.show();
        });
        //this.bannerAd.show();

        /*
        this.bannerAd.show()
            .then(() => {
                console.log('广告显示成功');
            })
            .catch(err => {
                console.log('广告组件出现问题', err);
            })*/
    },

    hideBannerAd:function()
    {
        if(this.bannerAd!==null)
            this.bannerAd.hide();
    },

    showBannerAd:function()
    {
        if(this.bannerAd!==null)
            this.bannerAd.show();
    },

    destroyBannerAd:function()
    {
        if(this.bannerAd!==null)
        {
            this.bannerAd.destroy();
            this.bannerAd=null;
        }
    },

    createNewDataStorage: function ()
    {
        console.log("create New DataStorage");
        let dataObj = {};

        dataObj.firstPlay = true;
        dataObj.bestScore = 0;
        dataObj.snd = "on";
        dataObj.nickName = "";
        dataObj.avatarUrl = "";
        dataObj.coin = GameConfig.DefaultCoinNum;
        dataObj.videoShareDate=0;

        this.firstPlay = true;
        this.bestScore = 0;
        Audio.instance.snd="on";
        this.nickName = "";
        this.avatarUrl = "";
        this.coin = GameConfig.DefaultCoinNum;
        this.videoShareDate=0;

        DataStorage.save("data.dat", dataObj);
    },

    saveDataStorage: function ()
    {
        let dataObj = {};
        dataObj.firstPlay = this.firstPlay;
        dataObj.bestScore = this.bestScore;
        dataObj.snd = Audio.instance.sndOn;
        dataObj.nickName = this.nickName;
        dataObj.avatarUrl = this.avatarUrl;
        dataObj.coin = this.coin;
        dataObj.videoShareDate=this.videoShareDate;
        DataStorage.save("data.dat", dataObj);
    },

    loadDataStorage: function ()
    {
        if (!DataStorage.dataExist("data.dat"))
        {
            //文件不存在,创建新的纪录
            this.createNewDataStorage();
        }
        else
        {
            let dataObj = DataStorage.load("data.dat");
            this.firstPlay = dataObj.firstPlay;
            this.bestScore = dataObj.bestScore;
            Audio.instance.sndOn = dataObj.snd;
            this.nickName = dataObj.nickName;
            this.avatarUrl = dataObj.avatarUrl;
            this.coin = dataObj.coin;
            this.videoShareDate=dataObj.videoShareDate;
        }
    },

    addCoin:function(val, fromNode, toNode)
    {
        this.coin+=val;
        if(this.coin<0)
            this.coin=0;
        this.saveDataStorage();


        if(val>0)
        {
            //特效播放
            let coinEffectNode = cc.Canvas.instance.node.getChildByName("coinEffect");
            this.schedule(() =>
            {
                let coinObj = cc.instantiate(this.coinPrefab);
                let worldPos = fromNode.convertToWorldSpaceAR(cc.v2(0, 0));
                //to effectNode Local src转effectNode本地坐标
                let effectNodeLocalPos = coinEffectNode.convertToNodeSpace(worldPos);
                coinEffectNode.addChild(coinObj);
                coinObj.setPosition(effectNodeLocalPos);

                //计算目标坐标
                worldPos = toNode.convertToWorldSpaceAR(cc.v2(0, 0));
                let dstLocalPos = coinEffectNode.convertToNodeSpace(worldPos);
                //move to dstLocalPos
                let seq = cc.sequence(cc.moveTo(0.25, dstLocalPos), cc.callFunc((node) =>
                    {
                        node.destroy();
                    }//,this.node,this.node
                ));
                coinObj.runAction(seq);

            }, 0.1, 7, 0);
        }


    },

    setVideoShareDate:function(date)
    {
        this.videoShareDate=date;
        this.saveDataStorage();
    },

    setFirstPlay:function(firstPlay)
    {
        this.firstPlay=firstPlay;
        this.saveDataStorage();
    },

    start()
    {
        this.loadDataStorage();
    },

    // update (dt) {},
});
