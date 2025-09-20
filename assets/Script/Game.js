import {GameState} from "./GameDef";
import Util from "./Util";
import Stone from "./Stone";
import Platform from "./Platform";
import VideoRecord from "./VideoRecord";

const Audio = require("./Audio");
const DataStorage = require("./DataStorage");
const AppMain=require("./AppMain");

const Game = cc.Class({
    extends: cc.Component,
    properties: {
        selfPlayerNode: {
            default: null,
            type: cc.Node
        },

        scoreLabel: {
            default: null,
            type: cc.Label
        },

        //readyGo 动画
        readyGoAnim: {
            default: null,
            type: cc.Animation
        },

        stonesNode: {
            default: null,
            type: cc.Node
        },

        stonePrefabs: {
            default: [],
            type: [cc.Prefab]
        },
        crackStonePrefab: {
            default: null,
            type: cc.Prefab
        },

        stripesNode: {
            default: null,
            type: cc.Node
        },

        stripePrefabs: {
            default: [],
            type: [cc.Prefab]
        },

        marksNode: {
            default: null,
            type: cc.Node
        },
        markPrefabs: {
            default: [],
            type: [cc.Prefab]
        },

        spotsNode: {
            default: null,
            type: cc.Node
        },
        spotPrefabs: {
            default: [],
            type: [cc.Prefab]
        },

        totemsNode: {
            default: null,
            type: cc.Node
        },

        totemPrefabs: {
            default: [],
            type: [cc.Prefab]
        },

        plantsNode: {
            default: null,
            type: cc.Node
        },
        plantsPrefabs: {
            default: [],
            type: [cc.Prefab]
        },

        crackEffectNode: {
            default: null,
            type: cc.Node
        },
        crackEffectPrefab: {
            default: null,
            type: cc.Prefab
        },

        perfectEffectNode: {
            default: null,
            type: cc.Node
        },
        perfectEffectPrefab: {
            default: null,
            type: cc.Prefab
        },

        splashEffect0: {
            default: null,
            type: cc.ParticleSystem
        },
        splashEffect1: {
            default: null,
            type: cc.ParticleSystem
        },


        shareBtn: {
            default: null,
            type: cc.Node
        },

        replayBtn: {
            default: null,
            type: cc.Node
        },

        //结算界面
        resultPanel: {
            default: null,
            type: cc.Node
        },

        //GUIDE
        guideText1: {
            default: null,
            type: cc.Node
        },
        guideText2: {
            default: null,
            type: cc.Node
        },
        guideTapAnim: {
            default: null,
            type: cc.Animation
        },
        guidePointerAnim: {
            default: null,
            type: cc.Animation
        },

        waterNode: {
            default: null,
            type: cc.Node
        },

        waterBubble: {
            default: null,
            type: cc.ParticleSystem
        },

        newRecordEffects: {
            default: [],
            type: [cc.ParticleSystem]
        },

        resultPanelNode: {
            default: null,
            type: cc.Node
        },

        coinLabel:{
            default:null,
            type:cc.Label
        },

        //--------------Invisible 属性-----------------

        //玩家自己Component
        selfPlayer: {
            default: null,
            type: cc.Component,
            visible: false
        },



        //--------------Invisible 属性 End-------------

    },

    statics: {
        instance: null
    },

    //----------------cc 生命周期回调-----------------
    onLoad()
    {
        Game.instance = this;

        this.reliveTimes=0;

        this.water = this.waterNode.getComponent("Water");
        this.water2 = this.waterNode.parent.getChildByName("water2").getComponent("Water");

        this.resultPanel = this.resultPanelNode.getComponent("ResultPanel");

        this.areaStartYPos = -AppMain.instance.screenHalfHeight;
        this.elapsedTime = 0;
        //关卡stone数据
        this.levelStones = [];
        //stone index
        this.stoneIndex = 0;
        this.stoneStartIndex = 0;
        this.lastTrunkStoneIndex = 0;
        //stripe y坐标
        this.stripeLastYPos = 0;
        this.stoneMinX = 0;
        this.stoneMinY = 0;
        this.stoneMaxX = 0;
        this.stoneMaxY = 0;
        this.branchStoneOdds = 0;

        this.holdDistance = 60;
        //旋转半径
        this.rotateRadius = 250;
        //完美抓取距离
        this.perfectHoldDis = 20;
        this.a2r = 0.017453293;
        //stone scale系数
        this.stoneScaleParams = [0.5, 0.6, 0.6, 0.7, 0.7, 0.7, 0.8, 0.8, 0.8];

        this.initObjectPool();

        this.node.parent.on(cc.Node.EventType.TOUCH_START, this.touchStartCallback, this.node);
        this.node.parent.on(cc.Node.EventType.TOUCH_END, this.touchEndCallback, this.node);

    },


    //对象池初始化
    initObjectPool: function ()
    {
        console.log("############ initObjectPool");
        //Stone
        this.stoneSprites = [];
        for (let i = 0; i < this.stonePrefabs.length; i++)
        {
            let sprite = cc.instantiate(this.stonePrefabs[i]);
            this.stoneSprites.push(sprite.getComponent(cc.Sprite));
        }

        this.stoneObjPool = new cc.NodePool();
        for (let i = 0; i < 150; i++)
        {
            let stone = cc.instantiate(this.stonePrefabs[0]);
            this.stoneObjPool.put(stone);
        }

        //crack Stone
        this.crackStoneObjPool = new cc.NodePool();
        for (let i = 0; i < 30; i++)
        {
            let stone = cc.instantiate(this.crackStonePrefab);
            this.crackStoneObjPool.put(stone);
        }

        //Stripe
        this.stripeSprites = [];
        for (let i = 0; i < this.stripePrefabs.length; i++)
        {
            let sprite = cc.instantiate(this.stripePrefabs[i]);
            this.stripeSprites.push(sprite.getComponent(cc.Sprite));
        }
        this.stripeObjPool = new cc.NodePool();
        for (let i = 0; i < 150; i++)
        {
            let stripe = cc.instantiate(this.stripePrefabs[0]);
            this.stripeObjPool.put(stripe);
        }

        //Marks
        this.markSprites = [];
        for (let i = 0; i < this.markPrefabs.length; i++)
        {
            let sprite = cc.instantiate(this.markPrefabs[i]);
            this.markSprites.push(sprite.getComponent(cc.Sprite));
        }
        this.markObjPool = new cc.NodePool();
        for (let i = 0; i < 50; i++)
        {
            let mark = cc.instantiate(this.markPrefabs[0]);
            this.markObjPool.put(mark);
        }

        //Spots
        this.spotSprites = [];
        for (let i = 0; i < this.spotPrefabs.length; i++)
        {
            let sprite = cc.instantiate(this.spotPrefabs[i]);
            this.spotSprites.push(sprite.getComponent(cc.Sprite));
        }
        this.spotObjPool = new cc.NodePool();
        for (let i = 0; i < 150; i++)
        {
            let spot = cc.instantiate(this.spotPrefabs[0]);
            this.spotObjPool.put(spot);
        }

        //totems
        this.totemSprites = [];
        for (let i = 0; i < this.totemPrefabs.length; i++)
        {
            let sprite = cc.instantiate(this.totemPrefabs[i]);
            this.totemSprites.push(sprite.getComponent(cc.Sprite));
        }
        this.totemObjPool = new cc.NodePool();
        for (let i = 0; i < 50; i++)
        {
            let totem = cc.instantiate(this.totemPrefabs[0]);
            this.totemObjPool.put(totem);
        }

        //plants
        this.plantSprites = [];
        for (let i = 0; i < this.plantsPrefabs.length; i++)
        {
            let sprite = cc.instantiate(this.plantsPrefabs[i]);
            this.plantSprites.push(sprite.getComponent(cc.Sprite));
        }
        this.plantObjPool = new cc.NodePool();
        for (let i = 0; i < 100; i++)
        {
            let plant = cc.instantiate(this.plantsPrefabs[0]);
            this.plantObjPool.put(plant);
        }

        //Perfect Effect
        this.perfectEffectPool = new cc.NodePool();
        for (let i = 0; i < 6; i++)
        {
            let perfectEffect = cc.instantiate(this.perfectEffectPrefab);
            this.perfectEffectPool.put(perfectEffect);
        }

        //Crack Effect
        this.crackEffectPool = new cc.NodePool();
        for (let i = 0; i < 12; i++)
        {
            let crackEffect = cc.instantiate(this.crackEffectPrefab);
            this.crackEffectPool.put(crackEffect);
        }
    },

    //根据idx取得石头位置
    getStonePos: function (index)
    {
        return cc.v2(this.levelStones[index].xpos - AppMain.instance.screenHalfWidth,
            this.levelStones[index].ypos - AppMain.instance.screenHalfHeight);
    },

    //完美抓取判定
    perfectHold: function ()
    {
        let holdIndex = this.selfPlayer.holdStoneId;
        if (this.levelStones[holdIndex].perfected)
            return;

        this.levelStones[holdIndex].perfected = true;

        let perfectEffect = this.perfectEffectPool.get();
        this.perfectEffectNode.addChild(perfectEffect);

        let stonePos = this.getStonePos(holdIndex);

        perfectEffect.setPosition(stonePos);
        perfectEffect.getComponent(cc.Animation).play();
        Audio.instance.playHoldPerfect();

        let crackEffect = this.crackEffectPool.get();
        this.crackEffectNode.addChild(crackEffect);
        crackEffect.setPosition(stonePos);
        //跟随石头Scale
        crackEffect.setScale(this.levelStones[holdIndex].scale, this.levelStones[holdIndex].scale);
        crackEffect.getComponent(cc.Animation).play();
    },

    disGuidePointer: function ()
    {
        let holdIndex = this.selfPlayer.holdStoneId + 1;
        let stonePos = this.getStonePos(holdIndex);
        this.guidePointerAnim.node.active = true;
        this.guidePointerAnim.node.setPosition(stonePos);
        this.guidePointerAnim.play();

    },

    getWaterHeight: function ()
    {
        return this.water.getHeight();
    },

    setWaterHeight: function (height)
    {
        this.water.setHeight(height);
        this.water2.setHeight(height);
    },

    updateCoinLabel:function()
    {
        this.coinLabel.string=""+AppMain.instance.coin;
    },

    playSplashEffect: function (pos)
    {
        this.splashEffect0.node.parent.active = true;
        let scenePos = this.stonesNode.parent.convertToNodeSpace(cc.v2(pos.x, pos.y));

        this.splashEffect0.node.parent.setPosition(scenePos);
        this.splashEffect0.resetSystem();
        this.splashEffect1.resetSystem();
    },



    start()
    {
        this.updateCoinLabel();

        if (CC_WECHATGAME)
        {
            wx.onShareAppMessage(function ()
            {

                let title = "我在玩峭壁逃亡，这游戏精彩刺激，你也快来挑战吧！";
                let url = "http://47.106.104.176:3010/image/panyanShare.jpg";

                return {
                    title: title,
                    imageUrl: url,
                    query: ""
                    /*
                    success: function (res)
                    {
                    },*/
                };

            });
        }

        this.selfPlayer = this.selfPlayerNode.getComponent("Player");
        this.selfPlayer.isSelf = true;

        this.gameInit();

        this.startGamePrepare();

        //AppMain.instance.gameState=GameState.GameEndless;
    },

    update(dt)
    {
        this.elapsedTime += dt;

        //update water bubble
        this.waterBubble.node.y = this.waterNode.y + this.getWaterHeight() - 500;

        if (!AppMain.instance.gameStarted)
            return;

        //console.log("stone count="+this.stonesNode.childrenCount);
        //console.log("stone start="+this.stoneStartIndex+" total="+this.levelStones.length);
        if (this.stonesNode.childrenCount <= 20)
        {
            this.createNewSceneObjs();
        }
    },

    touchStartCallback: function (event)
    {
        if (AppMain.instance.gameStarted)
            Game.instance.selfPlayer.tryHoldStone();
    },

    touchEndCallback: function (event)
    {
    },

    onReadyGoCompleted: function ()
    {
        this.startGame();
    },

    onPerfectAnimCompleted: function (node)
    {
        //回收特效
        this.perfectEffectPool.put(node);
    },

    strLen: function (str)
    {
        let len = 0;
        for (let i = 0; i < str.length; i++)
        {
            if (str.charCodeAt(i) > 256)
                len += 2;
            else
                len++;
        }
        return len;
    },

    getTrimStr: function (str)
    {
        if (this.strLen(str) <= 10)
            return str;
        else
        {
            let cnt = 0;
            for (let i = 0; i < str.length; i++)
            {
                if (str.charCodeAt(i) > 256)
                    cnt += 2;
                else
                    cnt++;
                if (cnt >= 10)
                {
                    return str.substr(0, i + 1) + "...";
                }
            }
        }
    },

    playerRelive: function ()
    {
        this.resultPanel.hide();
        this.selfPlayer.restart();
        let waterHeight = Game.instance.levelStones[this.selfPlayer.holdStoneId].ypos - 700;

        this.setWaterHeight(waterHeight);
    },

    gameReset: function ()
    {
        AppMain.instance.gameStarted = false;

        this.playNewRecordEffect(false);

        this.areaStartYPos = -AppMain.instance.screenHalfHeight;
        this.elapsedTime = 0;
        //关卡stone数据
        this.levelStones = [];
        //stone index
        this.stoneIndex = 0;
        this.stoneStartIndex = 0;
        this.lastTrunkStoneIndex = 0;
        //stripe y坐标
        this.stripeLastYPos = 0;
        this.stoneMinX = 0;
        this.stoneMinY = 0;
        this.stoneMaxX = 0;
        this.stoneMaxY = 0;

        this.branchStoneOdds = 0;

        this.selfPlayerNode.parent.active = false;

        //reset water
        this.water.reset();
        this.water2.reset();
        this.waterBubble.resetSystem();

        this.gameInit();
    },

    gameInit: function ()
    {
        let recycleArray = [];
        //clear场景节点
        for (let i = 0; i < this.stonesNode.childrenCount; i++)
            recycleArray.push(this.stonesNode.children[i]);
        for (let i = 0; i < recycleArray.length; i++)
        {
            if (recycleArray[i].name === "stone_crack")
                this.crackStoneObjPool.put(recycleArray[i]);
            else
                this.stoneObjPool.put(recycleArray[i]);
        }
        this.stonesNode.removeAllChildren();

        recycleArray = [];
        for (let i = 0; i < this.marksNode.childrenCount; i++)
            recycleArray.push(this.marksNode.children[i]);
        for (let i = 0; i < recycleArray.length; i++)
        {
            this.markObjPool.put(recycleArray[i]);
        }
        this.marksNode.removeAllChildren();

        //console.log("准备回收stripe="+this.stripesNode.childrenCount);
        recycleArray = [];
        for (let i = 0; i < this.stripesNode.childrenCount; i++)
            recycleArray.push(this.stripesNode.children[i]);
        for (let i = 0; i < recycleArray.length; i++)
        {
            this.stripeObjPool.put(recycleArray[i]);
        }
        //console.log("回收后stripe="+this.stripeObjPool.size());
        this.stripesNode.removeAllChildren();

        recycleArray = [];
        for (let i = 0; i < this.spotsNode.childrenCount; i++)
            recycleArray.push(this.spotsNode.children[i]);
        for (let i = 0; i < recycleArray.length; i++)
        {
            this.spotObjPool.put(recycleArray[i]);
        }
        this.spotsNode.removeAllChildren();

        recycleArray = [];
        for (let i = 0; i < this.totemsNode.childrenCount; i++)
            recycleArray.push(this.totemsNode.children[i]);
        for (let i = 0; i < recycleArray.length; i++)
        {
            this.totemObjPool.put(recycleArray[i]);
        }
        this.totemsNode.removeAllChildren();

        recycleArray = [];
        for (let i = 0; i < this.plantsNode.childrenCount; i++)
            recycleArray.push(this.plantsNode.children[i]);
        for (let i = 0; i < recycleArray.length; i++)
        {
            this.plantObjPool.put(recycleArray[i]);
        }
        this.plantsNode.removeAllChildren();

        recycleArray = [];
        for (let i = 0; i < this.crackEffectNode.childrenCount; i++)
            recycleArray.push(this.crackEffectNode.children[i]);
        for (let i = 0; i < recycleArray.length; i++)
        {
            this.crackEffectPool.put(recycleArray[i]);
        }
        this.crackEffectNode.removeAllChildren();

        //场景父节点reset
        this.stonesNode.parent.setPosition(0, 0);

        this.stripeLastYPos = Util.randRangeNumber(200, 500);

        let stoneTypeId = Util.randRangeNumber(0, 3);
        let randRotate = Util.randRangeNumber(0, 359);
        let randScale = this.stoneScaleParams[Util.randRangeNumber(0, this.stoneScaleParams.length - 1)];
        this.levelStones.push({
            id: this.stoneIndex++,
            typeId: stoneTypeId,
            xpos: 330,
            ypos: AppMain.instance.screenHalfHeight,
            rotate: randRotate,
            scale: randScale,
            perfected: false
        });

        this.levelInit();
        this.createNewSceneObjs();
    },

    startGamePrepare: function ()
    {
        this.readyGoAnim.play();
        Audio.instance.playReadyGo();

        this.selfPlayerNode.parent.active = true;

        this.selfPlayer.reset();

        if(this.TTGAME)
            AppMain.instance.recorder.start();
    },

    startGame: function ()
    {
        this.selfPlayer.setState("start");
        Audio.instance.playBgMusic(true);

        this.startRecycleSchedule();
        AppMain.instance.gameStarted = true;
    },

    //对象回收
    startRecycleSchedule: function ()
    {
        this.schedule(this.objRecycle, 5, cc.macro.REPEAT_FOREVER, 5);
    },

    objRecycle: function ()
    {
        let recycleArray = [];
        for (let i = 0; i < this.stonesNode.childrenCount; i++)
        {
            if (Math.abs(this.stonesNode.parent.y) - this.stonesNode.children[i].y > AppMain.instance.screenHalfHeight + 75)
            {
                recycleArray.push(this.stonesNode.children[i]);
            } else
                break;
        }
        for (let i = 0; i < recycleArray.length; i++)
        {
            //console.log("############# Recycle stone="+recycleArray[i].name);
            if (recycleArray[i].name === "stone_crack")
                this.crackStoneObjPool.put(recycleArray[i]);
            else
                this.stoneObjPool.put(recycleArray[i]);
        }

        //Recycle Stripes
        recycleArray = [];
        for (let i = 0; i < this.stripesNode.childrenCount; i++)
        {
            if (Math.abs(this.stonesNode.parent.y) - this.stripesNode.children[i].y > AppMain.instance.screenHalfHeight + 75)
            {
                recycleArray.push(this.stripesNode.children[i]);
            } else
                break;
        }
        for (let i = 0; i < recycleArray.length; i++)
        {
            this.stripeObjPool.put(recycleArray[i]);
        }

        //Recycle Marks
        recycleArray = [];
        for (let i = 0; i < this.marksNode.childrenCount; i++)
        {
            if (Math.abs(this.stonesNode.parent.y) - this.marksNode.children[i].y > AppMain.instance.screenHalfHeight + 75)
            {
                recycleArray.push(this.marksNode.children[i]);
            } else
                break;
        }
        for (let i = 0; i < recycleArray.length; i++)
        {
            this.markObjPool.put(recycleArray[i]);
        }

        //Recycle Spots
        recycleArray = [];
        for (let i = 0; i < this.spotsNode.childrenCount; i++)
        {
            if (Math.abs(this.stonesNode.parent.y) - this.spotsNode.children[i].y > AppMain.instance.screenHalfHeight + 75)
            {
                recycleArray.push(this.spotsNode.children[i]);
            } else
                break;
        }
        for (let i = 0; i < recycleArray.length; i++)
        {
            this.spotObjPool.put(recycleArray[i]);
        }

        //Recycle Totems
        recycleArray = [];
        for (let i = 0; i < this.totemsNode.childrenCount; i++)
        {
            if (Math.abs(this.stonesNode.parent.y) - this.totemsNode.children[i].y > AppMain.instance.screenHalfHeight + 75)
            {
                recycleArray.push(this.totemsNode.children[i]);
            } else
                break;
        }
        for (let i = 0; i < recycleArray.length; i++)
        {
            this.totemObjPool.put(recycleArray[i]);
        }

        //Recycle Plants
        recycleArray = [];
        for (let i = 0; i < this.plantsNode.childrenCount; i++)
        {
            if (Math.abs(this.stonesNode.parent.y) - this.plantsNode.children[i].y > AppMain.instance.screenHalfHeight + 75)
            {
                recycleArray.push(this.plantsNode.children[i]);
            } else
                break;
        }
        for (let i = 0; i < recycleArray.length; i++)
        {
            this.plantObjPool.put(recycleArray[i]);
        }

        //Recycle Crack Effect
        recycleArray = [];
        for (let i = 0; i < this.crackEffectNode.childrenCount; i++)
        {
            if (Math.abs(this.stonesNode.parent.y) - this.crackEffectNode.children[i].y > AppMain.instance.screenHalfHeight + 75)
            {
                recycleArray.push(this.crackEffectNode.children[i]);
            } else
                break;
        }
        for (let i = 0; i < recycleArray.length; i++)
        {
            this.crackEffectPool.put(recycleArray[i]);
        }
    },

    levelInit: function ()
    {
        //首先初始化起始固定数据
        let stoneTypeId = 0;
        let randRotate = 0;
        let randScale = 0;

        let angle = 0;
        let radian = 0;
        let x = 0;
        let y = 0;
        for (let i = 0; i < 10; i++)
        {
            let scheme = Util.randRangeNumber(0, 1);
            if (scheme === 0)
            {
                for (let j = 0; j < 8; j++)
                {
                    if (Math.random() < 0.3)
                        angle = Util.randRangeNumber(5, 15);
                    else
                        angle = Util.randRangeNumber(-15, -5);
                    radian = angle * this.a2r;
                    x = this.levelStones[this.lastTrunkStoneIndex].xpos;
                    y = this.levelStones[this.lastTrunkStoneIndex].ypos;
                    x += this.rotateRadius * Math.sin(radian);
                    y += this.rotateRadius * Math.cos(radian);
                    stoneTypeId = Util.randRangeNumber(0, 3);

                    this.lastTrunkStoneIndex = this.stoneIndex;
                    randRotate = Util.randRangeNumber(0, 359);
                    randScale = this.stoneScaleParams[Util.randRangeNumber(0, this.stoneScaleParams.length - 1)];
                    this.levelStones.push({
                        id: this.stoneIndex++,
                        typeId: stoneTypeId,
                        xpos: x,
                        ypos: y,
                        rotate: randRotate,
                        scale: randScale,
                        perfected: false,
                        node: null,
                        trunk: true
                    });

                    //branch stone
                    if (Math.random() < 0.3 && this.lastTrunkStoneIndex > 5)
                    {
                        if (Math.random() < 0.5)
                            angle = Util.randRangeNumber(-85, -60);
                        else
                            angle = Util.randRangeNumber(60, 85);
                        radian = angle * this.a2r;
                        x = this.levelStones[this.lastTrunkStoneIndex].xpos;
                        y = this.levelStones[this.lastTrunkStoneIndex].ypos;

                        if (Util.randRangeNumber(0, 100) > 40)
                        {
                            if (Math.random() < 0.5)
                            {
                                x += (this.rotateRadius - 60) * Math.sin(radian);
                                y += (this.rotateRadius - 60) * Math.cos(radian);
                            } else
                            {
                                x += (this.rotateRadius + 60) * Math.sin(radian);
                                y += (this.rotateRadius + 60) * Math.cos(radian);
                            }
                            stoneTypeId = Util.randRangeNumber(0, 3);
                            randRotate = Util.randRangeNumber(0, 359);
                        } else
                        {
                            x += this.rotateRadius * Math.sin(radian);
                            y += this.rotateRadius * Math.cos(radian);
                            stoneTypeId = this.stonePrefabs.length;
                            randRotate = 0;
                        }

                        randScale = this.stoneScaleParams[Util.randRangeNumber(0, this.stoneScaleParams.length - 1)];
                        this.levelStones.push({
                            id: this.stoneIndex++,
                            typeId: stoneTypeId,
                            xpos: x,
                            ypos: y,
                            rotate: randRotate,
                            scale: randScale,
                            perfected: false,
                            node: null,
                            trunk: false
                        });
                    }
                }
            } else if (scheme === 1)
            {
                for (let j = 0; j < 8; j++)
                {
                    if (Math.random() < 0.5)
                        angle = Util.randRangeNumber(16, 45);
                    else
                        angle = Util.randRangeNumber(-45, -16);
                    radian = angle * this.a2r;
                    x = this.levelStones[this.lastTrunkStoneIndex].xpos;
                    y = this.levelStones[this.lastTrunkStoneIndex].ypos;
                    x += this.rotateRadius * Math.sin(radian);
                    y += this.rotateRadius * Math.cos(radian);
                    stoneTypeId = Util.randRangeNumber(0, 3);

                    this.lastTrunkStoneIndex = this.stoneIndex;
                    randRotate = Util.randRangeNumber(0, 359);
                    randScale = this.stoneScaleParams[Util.randRangeNumber(0, this.stoneScaleParams.length - 1)];
                    this.levelStones.push({
                        id: this.stoneIndex++,
                        typeId: stoneTypeId,
                        xpos: x,
                        ypos: y,
                        rotate: randRotate,
                        scale: randScale,
                        perfected: false,
                        node: null,
                        trunk: true
                    });

                    //branch stone
                    if (Math.random() < 0.3 && this.lastTrunkStoneIndex > 5)
                    {
                        if (Math.random() < 0.5)
                            angle = Util.randRangeNumber(-85, -65);
                        else
                            angle = Util.randRangeNumber(65, 85);
                        radian = angle * this.a2r;
                        x = this.levelStones[this.lastTrunkStoneIndex].xpos;
                        y = this.levelStones[this.lastTrunkStoneIndex].ypos;

                        if (Util.randRangeNumber(0, 100) > 40)
                        {
                            if (Math.random() < 0.5)
                            {
                                x += (this.rotateRadius - 60) * Math.sin(radian);
                                y += (this.rotateRadius - 60) * Math.cos(radian);
                            } else
                            {
                                x += (this.rotateRadius + 60) * Math.sin(radian);
                                y += (this.rotateRadius + 60) * Math.cos(radian);
                            }
                            stoneTypeId = Util.randRangeNumber(0, 3);
                            randRotate = Util.randRangeNumber(0, 359);
                        } else
                        {
                            x += this.rotateRadius * Math.sin(radian);
                            y += this.rotateRadius * Math.cos(radian);
                            stoneTypeId = this.stonePrefabs.length;
                            randRotate = 0;
                        }

                        randScale = this.stoneScaleParams[Util.randRangeNumber(0, this.stoneScaleParams.length - 1)];
                        this.levelStones.push({
                            id: this.stoneIndex++,
                            typeId: stoneTypeId,
                            xpos: x,
                            ypos: y,
                            rotate: randRotate,
                            scale: randScale,
                            perfected: false,
                            node: null,
                            trunk: false
                        });
                    }
                }
            }
        }
        console.log("############# Total Stone Num=" + this.levelStones.length);
    },

    updateLevelRect: function (x, y)
    {
        if (x < this.stoneMinX)
            this.stoneMinX = x;
        if (x > this.stoneMaxX)
            this.stoneMaxX = x;
        if (y < this.stoneMinY)
            this.stoneMinY = y;
        if (y > this.stoneMaxY)
            this.stoneMaxY = y;
    },

    createNewSceneObjs: function ()
    {
        this.stoneMinX = this.levelStones[this.stoneStartIndex].xpos;
        this.stoneMinY = this.levelStones[this.stoneStartIndex].ypos;
        this.stoneMaxX = this.stoneMinX;
        this.stoneMaxY = this.stoneMinY;
        console.log("createNewScene stoneStartIdx=" + this.stoneStartIndex);
        if (this.stoneStartIndex + 30 >= this.levelStones.length - 20)
        {
            this.levelInit();
        }

        let stone = null;
        for (let i = this.stoneStartIndex; i < this.stoneStartIndex + 30; i++)
        {
            if (this.levelStones[i].typeId === this.stonePrefabs.length)
            {
                stone = this.crackStoneObjPool.get();
            } else
            {
                stone = this.stoneObjPool.get();
                if (stone === null)
                {
                    console.error("stone is null get from objpool size=" + this.stoneObjPool.size());
                }
                stone.getComponent(cc.Sprite).spriteFrame = this.stoneSprites[this.levelStones[i].typeId].spriteFrame;
            }

            this.stonesNode.addChild(stone);
            stone.setPosition(cc.v2(this.levelStones[i].xpos - AppMain.instance.screenHalfWidth,
                this.levelStones[i].ypos - AppMain.instance.screenHalfHeight));
            //console.log("new stone i="+i+" xpos="+this.levelStones[i].xpos+" ypos="+this.levelStones[i].ypos);
            stone.rotation = this.levelStones[i].rotate;
            stone.setScale(this.levelStones[i].scale, this.levelStones[i].scale);
            this.updateLevelRect(this.levelStones[i].xpos, this.levelStones[i].ypos);

            this.levelStones[i].node = stone;
        }
        this.stoneStartIndex += 30;

        console.log("########## Min(" + this.stoneMinX + "," + this.stoneMinY + ")   Max(" + this.stoneMaxX + "," + this.stoneMaxY + ")");

        let minScreen = Math.floor(this.stoneMinX / AppMain.instance.screenSize.width) - 1;
        let maxScreen = Math.floor(this.stoneMaxX / AppMain.instance.screenSize.width) + 1;

        let stripes = [];
        for (let i = 0; i < 50; i++)
        {
            if (Math.random() < 0.5)
            {
                stripes.push({ypos: this.stripeLastYPos, typeId: Util.randRangeNumber(0, 1)});
                this.stripeLastYPos += Util.randRangeNumber(100, 120);
                stripes.push({ypos: this.stripeLastYPos, typeId: Util.randRangeNumber(2, 4)});
                this.stripeLastYPos += Util.randRangeNumber(750, 1100);
            } else
            {
                stripes.push({ypos: this.stripeLastYPos, typeId: Util.randRangeNumber(1, 3)});
                this.stripeLastYPos += Util.randRangeNumber(90, 120);

                stripes.push({ypos: this.stripeLastYPos, typeId: Util.randRangeNumber(2, 3)});
                this.stripeLastYPos += Util.randRangeNumber(100, 150);

                stripes.push({ypos: this.stripeLastYPos, typeId: Util.randRangeNumber(3, 4)});
                this.stripeLastYPos += Util.randRangeNumber(850, 1100);
            }

            if (this.stripeLastYPos > this.stoneMaxY)
                break;
        }

        console.log("stripeDataLen=" + stripes.length + " stripeLastY=" + this.stripeLastYPos + " poolsize=" + this.stripeObjPool.size());

        //gen stripes
        for (let i = 0; i < stripes.length; i++)
        {
            for (let j = minScreen; j <= maxScreen; j++)
            {
                let stripe = this.stripeObjPool.get();
                stripe.getComponent(cc.Sprite).spriteFrame = this.stripeSprites[stripes[i].typeId].spriteFrame;
                this.stripesNode.addChild(stripe);

                stripe.setPosition(cc.v2(AppMain.instance.designResolutionWidth * j,
                    stripes[i].ypos - AppMain.instance.screenHalfHeight));
            }
        }
        console.log("stripe childrenCount=" + this.stripesNode.childrenCount);

        let areaMinX = minScreen * AppMain.instance.screenSize.width - AppMain.instance.screenHalfWidth;
        let areaMaxX = maxScreen * AppMain.instance.screenSize.width + AppMain.instance.screenHalfWidth;

        let areaMinY = this.areaStartYPos;//-this.screenHalfHeight;
        let areaMaxY = this.stoneMaxY;
        this.areaStartYPos = areaMaxY;

        //gen marks
        for (let i = 0; i < 25; i++)
        {
            let mark = this.markObjPool.get();
            mark.getComponent(cc.Sprite).spriteFrame = this.markSprites[Util.randRangeNumber(0, 1)].spriteFrame;
            this.marksNode.addChild(mark);
            mark.setPosition(cc.v2(Util.randRangeNumber(areaMinX, areaMaxX),
                Util.randRangeNumber(areaMinY, areaMaxY)));
        }

        //gen spots
        for (let i = 0; i < 70; i++)
        {
            let spot = this.spotObjPool.get();
            spot.getComponent(cc.Sprite).spriteFrame = this.spotSprites[Util.randRangeNumber(0, 2)].spriteFrame;
            this.spotsNode.addChild(spot);
            spot.setPosition(cc.v2(Util.randRangeNumber(areaMinX, areaMaxX),
                Util.randRangeNumber(areaMinY, areaMaxY)));
        }

        //gen totems
        for (let i = 0; i < 20; i++)
        {
            let totem = this.totemObjPool.get();
            totem.getComponent(cc.Sprite).spriteFrame = this.totemSprites[Util.randRangeNumber(0, 3)].spriteFrame;
            this.totemsNode.addChild(totem);
            totem.setPosition(cc.v2(Util.randRangeNumber(areaMinX, areaMaxX),
                Util.randRangeNumber(areaMinY, areaMaxY)));
        }

        //gen plants
        for (let i = 0; i < 45; i++)
        {
            let plant = this.plantObjPool.get();
            let rand = Util.randRangeNumber(0, 100);
            let plantType = 0;
            if (rand >= 0 && rand < 70)
                plantType = 0;
            else if (rand >= 70 && rand < 90)
                plantType = 1;
            else
                plantType = 2;
            plant.getComponent(cc.Sprite).spriteFrame = this.plantSprites[plantType].spriteFrame;
            this.plantsNode.addChild(plant);
            plant.setPosition(cc.v2(Util.randRangeNumber(areaMinX, areaMaxX),
                Util.randRangeNumber(areaMinY, areaMaxY)));
            plant.rotation = Util.randRangeNumber(-30, 30);
            let plantScale = Util.randRangeNumber(60, 100) * 0.01;
            plant.setScale(plantScale, plantScale);
        }
    },

    playNewRecordEffect: function (isPlay)
    {
        if (isPlay)
        {
            this.newRecordEffects[0].resetSystem();

            this.scheduleOnce(() =>
            {
                if (Game.instance.resultPanelNode.active === true)
                    this.newRecordEffects[1].resetSystem();
            }, 0.3);

            this.scheduleOnce(() =>
            {
                if (Game.instance.resultPanelNode.active === true)
                    this.newRecordEffects[2].resetSystem();
            }, 0.6);
        } else
        {
            this.newRecordEffects[0].stopSystem();
            this.newRecordEffects[1].stopSystem();
            this.newRecordEffects[2].stopSystem();
        }
    },

    gameOver: function ()
    {
        AppMain.instance.gameStarted = false;
        Audio.instance.playBgMusic(false);

        //this.unschedule(this.objRecycle);

        if (AppMain.instance.TTGAME)
        {
            AppMain.instance.recorder.stop();
        }

        this.scheduleOnce(() =>
        {
            let score = Game.instance.selfPlayer.holdStoneId;
            this.resultPanel.show(score);


        }, 0.8);



    },

});
