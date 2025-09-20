
const Game=require("./Game")
cc.Class({
    extends: cc.Component,

    onAnimCompleted:function (animName)
    {
        if(animName==="readygo")
        {
            Game.instance.onReadyGoCompleted();
        }
        else if(animName==="perfect")
        {
            Game.instance.onPerfectAnimCompleted(this.node);
        }

    },
});
