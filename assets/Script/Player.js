

import Util from "./Util";
const AppMain=require("./AppMain");
const Game = require("./Game");
const Audio = require("./Audio");
cc.Class({
    extends: cc.Component,

    properties: {
        //转动速度
        rotateSpeed: {
            default: 175,
            visible: false
        },

        //LHand的世界坐标
        lHandWorldPos: {
            visible: false,
            type: cc.Vec2,
            get: function () {
                if (this.lHandBone) {
                    let localPoint = cc.v2(this.lHandBone.global.x, -this.lHandBone.global.y);
                    return this.armature.display.convertToWorldSpace(localPoint);
                }
            }
        },

        //RHand的世界坐标
        rHandWorldPos: {
            visible: false,
            type: cc.Vec2,
            get: function () {
                if (this.rHandBone) {
                    let localPoint = cc.v2(this.rHandBone.global.x, -this.rHandBone.global.y);
                    return this.armature.display.convertToWorldSpace(localPoint);
                }
            }
        },

        //玩家中心世界坐标
        centerWorldPos: {
            visible: false,
            type: cc.Vec2,
            get: function () {
                if (this.rHandBone) {
                    let localPoint = cc.v2(this.rHandBone.global.x, -this.rHandBone.global.y);
                    return this.armature.display.convertToWorldSpace(localPoint);
                }
            }
        },

        bubbleEffect: {
            default: null,
            type: cc.ParticleSystem
        },

        isSelf: {
            default: true,
            visible: false
        },

        playerData: {
            default: null,
            type: Object,
            visible: false
        },

        roleId: {
            default: 1,
            visible: false
        },

    },

    reset: function () {

        this.rotateSpeed = 175;
        this.armatureDisplay.playAnimation("idle", 0);
        this.state = "idle";
        this.holdState = "lhand";
        this.holdStoneId = 0;
        this.holdStoneCount = 0;

        this.bubbleEffect.stopSystem();

        this.holdStartRotation = 0;

        this.aiHoldFirstCircle = false;

        this.joint.rotation = 0;
        this.node.rotation = 0;

        this.joint.setPosition(Game.instance.levelStones[0].xpos - AppMain.instance.screenHalfWidth,
            Game.instance.levelStones[0].ypos - AppMain.instance.screenHalfHeight);
        this.node.setPosition(this.lh_pos);
        if (this.shadowDisplay) {
            this.shadowDisplay.node.setPosition(this.lh_shadow_pos);
            this.shadowDisplay.node.rotation = 0;
            this.shadowDisplay.playAnimation("idle", 0);
        }
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad() {
        this.state = "idle";
        this.holdState = "lhand";
        //抓住的石头id
        this.holdStoneId = 0;
        this.holdStoneCount = 0;
        this.joint = this.node.parent;
        this.roleNode = this.node.getChildByName("role");
        this.armatureDisplay = this.roleNode.getComponent(dragonBones.ArmatureDisplay);
        this.armature = this.armatureDisplay.armature();

        if (this.node.name === "selfPlayer") {
            let shadowNode = this.node.parent.getChildByName("shadow");
            this.shadowDisplay = shadowNode.getComponent(dragonBones.ArmatureDisplay);
        }
        else {
            this.shadowDisplay = null;
        }

        //抓住石头时的rotation
        this.holdStartRotation = 0;

        this.fallThreshold = 720;

        //x,y速度
        this.xv = 0;
        this.yv = 0;
        this.rv = 0;

        this.lh_pos = cc.v2(125, -60);
        this.lh_shadow_pos = cc.v2(135, -80);
        this.rh_pos = cc.v2(-125, -60);
        this.rh_shadow_pos = cc.v2(-115, -80);


        //fall x,y加速度
        this.fallXAcce = 40;
        this.fallYAcce = 3750;
        this.fallRotateAcce = 240;

        this.aiHoldFirstCircle = false;

        //LHand bone & RHand bone
        this.lHandBone = this.armature.getBone("IK_ArmL");
        this.rHandBone = this.armature.getBone("IK_ArmR");

        this.centerNode = this.node.getChildByName("center");

        this.armatureDisplay.addEventListener(dragonBones.EventObject.COMPLETE, this.animEventHandler, this);
        this.resurgenceTime = new Date();
    },

    animEventHandler: function (event) {
        if (event.type === dragonBones.EventObject.COMPLETE) {
            if (event.animationState.name === "start") {
                this.holdState = "lhand_rotate";
            }
            /*
            if (event.detail.animationState.name === "start")
            {
                this.holdState = "lhand_rotate";
            }*/

            /*
            else if (event.detail.animationState.name === "hold_R")
            {
                this.holdState="rhand_rotate";
            }
            */
        }
    },

    start() {

    },

    restart: function () {
        this.bubbleEffect.stopSystem();
        this.setState("start");
        this.joint.rotation = 0;
        this.node.rotation = 0;
        if (this.shadowDisplay)
            this.shadowDisplay.node.rotation = 0;
        this.holdStartRotation = 0;
        this.joint.setPosition(Game.instance.levelStones[this.holdStoneId].xpos - AppMain.instance.screenHalfWidth,
            Game.instance.levelStones[this.holdStoneId].ypos - AppMain.instance.screenHalfHeight);
        this.node.setPosition(this.lh_pos);
        if (this.shadowDisplay)
            this.shadowDisplay.node.setPosition(this.lh_shadow_pos);

    },

    update(dt) {
        if (this.holdState === "fall_l") {
            this.fallUpdate(dt);
        }
        else if (this.holdState === "fall_r") {
            this.fallUpdate(dt);
        }

        if (AppMain.instance.gameStarted === false)
            return;
        if (this.holdState === "lhand_rotate") {
            if (AppMain.instance.firstPlay && this.holdStoneId === 0) {
                //GUIDE 0
                let rHandPos = this.rHandWorldPos;

                let dis = rHandPos.sub(cc.v2(Game.instance.levelStones[1].xpos + Game.instance.stonesNode.parent.x,
                    Game.instance.levelStones[1].ypos + Game.instance.stonesNode.parent.y)).mag();

                if (dis < 35) {
                    if (Game.instance.guideText1.active === false) {
                        Game.instance.guideText1.active = true;
                        Game.instance.guideTapAnim.node.active = true;
                        Game.instance.guideTapAnim.play();

                        Game.instance.disGuidePointer();

                        //player stop rotate
                        this.rotateSpeed = 0;
                        //stop water
                        Game.instance.water.riseSpeed = 0;
                        Game.instance.water2.riseSpeed = 0;
                    }
                }
            }
            this.joint.rotation -= this.rotateSpeed * dt;

            let waterWorldHeight = Game.instance.getWaterHeight();// + Game.instance.stonesNode.parent.getPosition().y;
            if (waterWorldHeight > Game.instance.levelStones[this.holdStoneId].ypos + 135) {
                Game.instance.gameOver();
                this.fallLeft();
                Audio.instance.playInWater();
                this.bubbleEffect.resetSystem();
            }

        }
        else if (this.holdState === "rhand_rotate") {
            if (AppMain.instance.firstPlay && this.holdStoneId === 1) {
                //GUIDE 1
                let lHandPos = this.lHandWorldPos;
                let dis = lHandPos.sub(cc.v2(Game.instance.levelStones[2].xpos + Game.instance.stonesNode.parent.x,
                    Game.instance.levelStones[2].ypos + Game.instance.stonesNode.parent.y)).mag();

                if (dis < 10) {
                    if (Game.instance.guideText2.active === false) {
                        Game.instance.guideText2.active = true;
                        Game.instance.guideTapAnim.node.active = true;
                        Game.instance.guideTapAnim.play();
                        Game.instance.disGuidePointer();
                        //player stop rotate
                        this.rotateSpeed = 0;
                        //stop water
                        Game.instance.water.riseSpeed = 0;
                        Game.instance.water2.riseSpeed = 0;
                    }
                }
            }

            this.joint.rotation += this.rotateSpeed * dt;

            this.updateGameArgs();


            let waterWorldHeight = Game.instance.getWaterHeight();// + Game.instance.stonesNode.parent.getPosition().y;
            if (waterWorldHeight > Game.instance.levelStones[this.holdStoneId].ypos + 135) {
                Game.instance.gameOver();
                this.fallRight();
                Audio.instance.playInWater();
                this.bubbleEffect.resetSystem();
            }
        }

        //update shadow position
        //role world position
        let worldPos = this.node.parent.convertToWorldSpace(this.node.getPosition());
        worldPos.x += 10;
        worldPos.y -= 20;
        let shadowPos = this.node.parent.convertToNodeSpace(cc.v2(worldPos.x, worldPos.y));
        this.shadowDisplay.node.setPosition(shadowPos);

    },

    fallUpdate: function (dt) {

        let pos = this.joint.getPosition();
        let center = this.centerNode.getPosition();
        let oldWorldPos = this.node.convertToWorldSpace(cc.v2(center.x, center.y));
        let waterWorldHeight = Game.instance.getWaterHeight() + Game.instance.stonesNode.parent.getPosition().y;
        let inWater = false;
        if (oldWorldPos.y < waterWorldHeight) {
            inWater = true;
        }

        if (inWater)
            this.joint.setPosition(pos.x + 40 * dt, pos.y - 155 * dt);
        else
            this.joint.setPosition(pos.x + this.xv * dt, pos.y + this.yv * dt);

        if (this.xv < 0) {
            this.xv += this.fallXAcce * dt;
            if (this.xv > 0)
                this.xv = 0;
        }
        else if (this.xv > 0) {
            this.xv -= this.fallXAcce * dt;
            if (this.xv < 0)
                this.xv = 0;
        }

        this.yv -= this.fallYAcce * dt;

        if (inWater) {
            if (this.rv > 0)
                this.node.rotation += 45 * dt;
            else
                this.node.rotation -= 45 * dt;
        }
        else
            this.node.rotation += this.rv * dt;

        if (this.shadowDisplay)
            this.shadowDisplay.node.rotation = this.node.rotation;
        if (this.holdState === "fall_l")
            this.rv -= this.fallRotateAcce * dt;
        else
            this.rv += this.fallRotateAcce * dt;

        let newWorldPos = this.node.convertToWorldSpace(cc.v2(center.x, center.y));

        if (oldWorldPos.y >= waterWorldHeight && newWorldPos.y <= waterWorldHeight) {
            Game.instance.playSplashEffect(newWorldPos);
            Audio.instance.playFallWater();
            this.bubbleEffect.resetSystem();
        }
    },

    setState: function (state) {
        if (state === "start") {
            this.armatureDisplay.playAnimation("start", 1);
            if (this.shadowDisplay)
                this.shadowDisplay.playAnimation("start", 1);
            this.state = "start";
            this.holdState = "lhand";
        }
        else if (state === "hold_R") {
            this.armatureDisplay.playAnimation("hold_R", 1);
            if (this.shadowDisplay)
                this.shadowDisplay.playAnimation("hold_R", 1);
            this.state = "hold_R";
            this.holdState = "rhand_rotate";
        }
        else if (state === "hold_L") {
            this.armatureDisplay.playAnimation("hold_L", 1);
            if (this.shadowDisplay)
                this.shadowDisplay.playAnimation("hold_L", 1);
            this.state = "hold_L";
            this.holdState = "lhand_rotate";
        }
    },

    fallLeft: function () {
        this.armatureDisplay.playAnimation("hold_R", 1);
        if (this.shadowDisplay)
            this.shadowDisplay.playAnimation("hold_R", 1);
        this.holdState = "fall_l";
        let angle = this.joint.rotation % 360;
        if (angle < -170 && angle > -350) {
            this.xv = 300;
            this.yv = 0;
        }
        else {
            this.xv = -300;
            this.yv = 150;
        }
        this.rv = -45;
    },

    fallRight: function () {
        this.armatureDisplay.playAnimation("hold_L", 1);
        if (this.shadowDisplay)
            this.shadowDisplay.playAnimation("hold_L", 1);
        this.holdState = "fall_r";
        //console.log("###Rotation abs="+Math.abs(this.joint.rotation));
        let angle = 360 - Math.abs(this.joint.rotation % 360);
        //console.log("###angle "+angle);
        if (angle > 10 && angle < 190) {
            this.xv = 300;
            this.yv = 150;
        }
        else {
            this.xv = -300;
            this.yv = 0;
        }
        this.rv = 45;
    },

    updateGameArgs: function () {
        if (this.holdStoneCount > 5 && this.holdStoneCount <= 20) {
            this.rotateSpeed = 180;
            Game.instance.branchStoneOdds = 0.15;
            Game.instance.water.riseSpeed = 160;
            Game.instance.water2.riseSpeed = 160;
        }
        else if (this.holdStoneCount > 20 && this.holdStoneCount <= 50) {
            this.rotateSpeed = 180;
            Game.instance.branchStoneOdds = 0.25;
            Game.instance.water.riseSpeed = 180;
            Game.instance.water2.riseSpeed = 180;
        }
        else if (this.holdStoneCount > 50 && this.holdStoneCount <= 100) {
            this.rotateSpeed = 190;
            Game.instance.branchStoneOdds = 0.3;
            Game.instance.water.riseSpeed = 230;
            Game.instance.water2.riseSpeed = 230;
        }
        else if (this.holdStoneCount > 100 && this.holdStoneCount <= 150) {
            this.rotateSpeed = 190;
            Game.instance.branchStoneOdds = 0.3;
            Game.instance.water.riseSpeed = 260;
            Game.instance.water2.riseSpeed = 260;
        }
        else if (this.holdStoneCount > 150 && this.holdStoneCount <= 250) {
            this.rotateSpeed = 200;
            Game.instance.branchStoneOdds = 0.35;
            Game.instance.water.riseSpeed = 300;
            Game.instance.water2.riseSpeed = 300;
        }
        else if (this.holdStoneCount > 250) {
            this.rotateSpeed = 200;
            Game.instance.branchStoneOdds = 0.35;
            Game.instance.water.riseSpeed = 350;
            Game.instance.water2.riseSpeed = 350;
        }
    },

    tryHoldStone() {
        if (this.holdState !== "lhand_rotate" && this.holdState !== "rhand_rotate")
            return;

        if (this.holdState === "lhand_rotate") {
            let rHandPos = this.rHandWorldPos;
            //检测右手与石头距离
            let startId = this.holdStoneId - 4;
            if (startId < 0)
                startId = 0;
            let endId = this.holdStoneId + 4;
            if (endId > Game.instance.levelStones.length - 1)
                endId = Game.instance.levelStones.length - 1;

            for (let i = startId; i <= endId; i++) {
                let dis = rHandPos.sub(cc.v2(Game.instance.levelStones[i].xpos + Game.instance.stonesNode.parent.x,
                    Game.instance.levelStones[i].ypos + Game.instance.stonesNode.parent.y)).mag();

                //console.log("dis["+i+"]="+dis);
                let holdDis = 15 + 55 * Game.instance.levelStones[i].scale;
                if (dis <= holdDis) {
                    if (Game.instance.levelStones[i].typeId === Game.instance.stonePrefabs.length) {
                        let crackStone = Game.instance.levelStones[i].node;
                        if (crackStone !== null) {
                            crackStone.getComponent(cc.Animation).play();
                        }

                        Game.instance.gameOver();
                        this.fallLeft();
                        if (this.isSelf) {
                            Audio.instance.playFall();
                            Audio.instance.playHoldFail();
                        }
                        return;
                    }

                    //console.log("抓取距离="+dis);
                    this.setState("hold_R");
                    let oldHoldStoneId = this.holdStoneId;
                    this.holdStoneId = i;
                    this.holdStoneCount++;
                    this.joint.x = Game.instance.levelStones[i].xpos - AppMain.instance.screenHalfWidth;
                    this.joint.y = Game.instance.levelStones[i].ypos - AppMain.instance.screenHalfHeight;
                    this.node.setPosition(this.rh_pos);
                    if (this.shadowDisplay)
                        this.shadowDisplay.node.setPosition(this.rh_shadow_pos);

                    if (this.holdStoneId > oldHoldStoneId)
                        Game.instance.scoreLabel.string = "-" + this.holdStoneId + "-";

                    //完美抓取判断
                    if (dis <= Game.instance.perfectHoldDis) {
                        //perfect effect
                        Game.instance.perfectHold();
                    }

                    //滚屏
                    let oldPos = Game.instance.stonesNode.parent.getPosition();
                    let newXPos = 330 - Game.instance.levelStones[i].xpos;
                    let newYPos = AppMain.instance.screenHalfHeight - Game.instance.levelStones[i].ypos;

                    //if (oldPos.y > newYPos)
                    {
                        let moveAction = cc.moveTo(0.3, cc.v2(newXPos, newYPos));
                        Game.instance.stonesNode.parent.runAction(moveAction);
                    }

                    this.holdStartRotation = this.joint.rotation;
                    if (this.isSelf)
                        Audio.instance.playHold();

                    this.updateGameArgs();

                    if (oldHoldStoneId === 0 && Game.instance.guideText1.active === true) {
                        Game.instance.guideText1.active = false;
                        Game.instance.guideTapAnim.node.active = false;
                        Game.instance.guidePointerAnim.node.active = false;
                        this.rotateSpeed = 175;
                        Game.instance.water.riseSpeed = 150;
                        Game.instance.water2.riseSpeed = 150;
                    }

                    if(AppMain.instance.firstPlay && this.holdStoneId>4)
                    {
                        AppMain.instance.setFirstPlay(false);
                    }

                    return;
                }
            }
            //抓取失败
            Game.instance.gameOver();
            this.fallLeft();
            if (this.isSelf) {
                Audio.instance.playFall();
                Audio.instance.playHoldFail();
            }
        }
        else if (this.holdState === "rhand_rotate") {
            let lHandPos = this.lHandWorldPos;
            //检测右手与石头距离(取前后5个石头)
            let startId = this.holdStoneId - 4;
            if (startId < 0)
                startId = 0;
            let endId = this.holdStoneId + 4;
            if (endId > Game.instance.levelStones.length - 1)
                endId = Game.instance.levelStones.length - 1;

            for (let i = startId; i <= endId; i++) {
                let dis = lHandPos.sub(cc.v2(Game.instance.levelStones[i].xpos + Game.instance.stonesNode.parent.x,
                    Game.instance.levelStones[i].ypos + Game.instance.stonesNode.parent.y)).mag();

                //console.log("dis["+i+"]="+dis);
                let holdDis = 15 + 55 * Game.instance.levelStones[i].scale;
                if (dis <= holdDis) {
                    if (Game.instance.levelStones[i].typeId === Game.instance.stonePrefabs.length) {
                        let crackStone = Game.instance.levelStones[i].node;
                        if (crackStone !== null) {
                            crackStone.getComponent(cc.Animation).play();
                        }

                        Game.instance.gameOver();
                        this.fallRight();
                        if (this.isSelf) {
                            Audio.instance.playFall();
                            Audio.instance.playHoldFail();
                        }
                        return;
                    }

                    //console.log("抓取距离="+dis);
                    this.setState("hold_L");
                    let oldHoldStoneId = this.holdStoneId;
                    this.holdStoneId = i;
                    this.holdStoneCount++;
                    this.joint.x = Game.instance.levelStones[i].xpos - AppMain.instance.screenHalfWidth;
                    this.joint.y = Game.instance.levelStones[i].ypos - AppMain.instance.screenHalfHeight;
                    this.node.setPosition(this.lh_pos);
                    if (this.shadowDisplay)
                        this.shadowDisplay.node.setPosition(this.lh_shadow_pos);

                    if (this.holdStoneId > oldHoldStoneId)
                        Game.instance.scoreLabel.string = "-" + this.holdStoneId + "-";

                    //完美抓取判断
                    if (dis <= Game.instance.perfectHoldDis) {
                        //perfect effect
                        Game.instance.perfectHold();
                    }

                    //滚屏
                    let oldPos = Game.instance.stonesNode.parent.getPosition();
                    let newXPos = 330 - Game.instance.levelStones[i].xpos;
                    let newYPos = AppMain.instance.screenHalfHeight - Game.instance.levelStones[i].ypos;

                    //if (oldPos.y > newYPos)
                    {
                        let moveAction = cc.moveTo(0.3, cc.v2(newXPos, newYPos));
                        Game.instance.stonesNode.parent.runAction(moveAction);
                    }

                    this.holdStartRotation = this.joint.rotation;
                    if (this.isSelf)
                        Audio.instance.playHold();

                    this.updateGameArgs();

                    if (/*oldHoldStoneId === 1 &&*/ Game.instance.guideText2.active === true) {
                        Game.instance.guideText2.active = false;
                        Game.instance.guideTapAnim.node.active = false;
                        Game.instance.guidePointerAnim.node.active = false;
                        this.rotateSpeed = 175;
                        Game.instance.water.riseSpeed = 150;
                        Game.instance.water2.riseSpeed = 150;

                        //AppMain.instance.firstPlay = false;
                        //AppMain.instance.saveDataStorage();
                    }

                    if(AppMain.instance.firstPlay && this.holdStoneId>4)
                    {
                        AppMain.instance.setFirstPlay(false);
                    }

                    return;
                }
            }

            //抓取失败
            Game.instance.gameOver();
            this.fallRight();
            if (this.isSelf) {
                Audio.instance.playFall();
                Audio.instance.playHoldFail();
            }
        }
    },
});
