
cc.Class({
    extends: cc.Component,

    properties: {
        smokeEffect: {
            default: null,
            type: cc.ParticleSystem,
        },
    },

    onAnimCompleted: function (animName)
    {
        this.smokeEffect.resetSystem();
    },
});
