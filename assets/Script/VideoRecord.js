export default class VideoRecord
{
    constructor()
    {
        this.recorder=tt.getGameRecorderManager();
        this.clipPath="";
        this.recorder.onStart(res=>{
            console.log('tt record start');
            this.recorder.recordClip({
                timeRange:[1,59]
            });
        });

        this.recorder.onPause(res=>{
            console.log('tt record pause');
        });

        this.recorder.onResume(res=>{
            console.log('tt record resume');
        });

        this.recorder.onStop(res=>{
            console.log('tt record stop');
            this.recorder.clipVideo({
                path:res.videoPath,
                success:(r)=>{

                    this.clipPath=r.videoPath;
                    console.log("ClipV success="+this.clipPath);
                }
            });
        });

        this.recorder.onError(res=>{
            console.log('tt record error');
        });

        this.recorder.onInterruptionBegin(res=>{
            console.log('tt record onInterruptionBegin');
        });

        this.recorder.onInterruptionEnd(res=>{
            console.log('tt record onInterruptionEnd');
        });
    }

    getClipPath()
    {
        return this.clipPath;
    }

    shareClip(callback=null)
    {
        console.log("CLIPPATH="+this.clipPath);
        if(this.clipPath!=="")
        {
            console.log("tt.shareVideo");
            tt.shareVideo({
                videoPath:this.clipPath,
                success(res){
                    console.log("视频分享成功");
                    if(callback!==null)
                        callback();
                },
                fail(res){
                    console.log("视频分享失败");
                },
                extra:{createChallenge:false}
            });
        }
    }

    start(dur=60)
    {
        this.recorder.start({duration:dur});
    }

    stop()
    {
        this.recorder.stop();
    }


}