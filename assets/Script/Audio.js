/*
管理Audio播放
 */

const Audio=cc.Class({
    extends: cc.Component,

    properties: {
        //背景音乐
        bgMusic:{
            default:null,
            type:cc.AudioClip
        },

        acReadyGo:{
            default:null,
            type:cc.AudioClip
        },

        acFall:{
            default:null,
            type:cc.AudioClip
        },

        acHold:{
            default:null,
            type:cc.AudioClip
        },

        acHoldPerfect:{
            default:null,
            type:cc.AudioClip
        },

        acHoldFail:{
            default:null,
            type:cc.AudioClip
        },

        acFallWater:{
            default:null,
            type:cc.AudioClip
        },

        acInWater:{
            default:null,
            type:cc.AudioClip
        },

        sndOn:{
            default:"on",
            visible:false
        },
    },

    statics:{
        instance:null,
    },

    onLoad()
    {
        Audio.instance = this;
        cc.game.addPersistRootNode(this.node);
    },


    playBgMusic:function (playFlag)
    {
        if(playFlag)
        {
            if(this.sndOn==="on")
                cc.audioEngine.playMusic(this.bgMusic, true);
        }
        else
        {
            cc.audioEngine.stopMusic();
        }
    },

    playReadyGo:function()
    {
        if(this.sndOn==="on")
            cc.audioEngine.play(this.acReadyGo,false,1.0);
    },


    playFall:function()
    {
        if(this.sndOn==="on")
            cc.audioEngine.play(this.acFall,false,1.0);
    },

    playHold:function()
    {
        if(this.sndOn==="on")
            cc.audioEngine.play(this.acHold,false, 0.5);
    },

    playHoldPerfect:function()
    {
        if(this.sndOn==="on")
            cc.audioEngine.play(this.acHoldPerfect,false,1.0);
    },

    playHoldFail:function()
    {
        if(this.sndOn==="on")
            cc.audioEngine.play(this.acHoldFail,false,1.0);
    },

    playFallWater:function()
    {
        if(this.sndOn==="on")
            cc.audioEngine.play(this.acFallWater,false,1.0);
    },

    playInWater:function()
    {
        if(this.sndOn==="on")
            cc.audioEngine.play(this.acInWater,false,1.0);
    },

    stopAll:function ()
    {
        cc.audioEngine.stopAll();
    }
});















