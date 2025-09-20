import {GameState} from "./GameDef";

const AppMain=require("./AppMain");
const Audio=require("./Audio");
cc.Class({
    extends: cc.Component,

    properties: {
        countDownLabel:{
            default:null,
            type:cc.Label
        },
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        this.count=3;
    },

    start () {

    },

    show:function ()
    {
        AppMain.instance.hideBannerAd();
        this.node.active=true;
        this.countDownLabel.node.scale=3;
        this.countDownLabel.string="3";
        this.count=3;
        this.changeCountDown();
    },

    changeCountDown:function()
    {
        if(this.count<=0)
        {
            this.hide();
            AppMain.instance.gameStarted = true;
            Audio.instance.playBgMusic(true);
            return;
        }
        this.countDownLabel.string=""+this.count;
        this.countDownLabel.node.scale=3;
        //let act = cc.scaleTo(0.35, 1,1).easing(cc.easeIn(3.0));
        let act = cc.scaleTo(0.28, 1,1).easing(cc.easeBackOut());
        let seq = cc.sequence(act, cc.callFunc(() =>
        {
            this.scheduleOnce(() =>
            {
                this.count--;

                this.changeCountDown();
            }, 0.6);

        }));
        this.countDownLabel.node.runAction(seq);
    },

    hide:function ()
    {
        this.node.active=false;
    },

    // update (dt) {},
});
