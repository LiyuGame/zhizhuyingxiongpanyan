
export const GameState={
    MainMenu:0,
    GameEndless:1,
};

export const GameConfig={
    DefaultCoinNum:800, //游戏初始金币数量
    ReliveTimesLimit:2, //复活次数限制
    RelivePrice:100,
    RelivePrice2:300,
    VideoShareCoinAward:800,
};

export const Language=cc.Enum({
    ZH:0,
    EN:1,
});

export const GamePlatform=cc.Enum({
    //开发测试环境
    Normal:0,
    //TT Game
    TTGame:1,
    //微信
    WECHAT:2,
    //手机QQ
    QQPlay:3
});

export const ApiUrl = {
    ActivateUrl: "",
    UpdateScoreUrl: "",
    GetRankUrl: "",
};

export const AdKey={
    videoAd:"",
    bannerAd:"",
}