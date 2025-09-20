
const DataStorage = require("./DataStorage");
export default class Platform
{
    constructor()
    {
        //this.uidFileName = wx.env.USER_DATA_PATH+"/uid.dat";
        //console.log("path="+this.uidFileName);
        this.uidFileName = "uid.dat";
        this.uid = "";
    }

    genUUID()
    {
        let d = new Date().getTime();
        let uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c)
        {
            var r = (d + Math.random() * 16) % 16 | 0;
            d = Math.floor(d / 16);
            return (c == 'x' ? r : (r & 0x3 | 0x8)).toString(16);
        });
        return uuid;
    }

    uidCheck()
    {
        if (!DataStorage.dataExist("uid")) {
            //文件不存在,创建新的纪录
            this.uid=this.genUUID();
            DataStorage.save("uid", {uid: this.uid});
        }
        else
        {
            let data = DataStorage.load("uid");
            this.uid=data.uid;
        }
    }

    //用户检查
    uidCheckInFile()
    {
        //wx文件
        let fs = wx.getFileSystemManager();
        try
        {
            let ret = fs.accessSync(this.uidFileName);
            let filestr=fs.readFileSync(this.uidFileName,'utf8');
            this.uid=JSON.parse(filestr).uid;
            //console.log("uidddd="+this.uid);
        }
        catch (e)
        {
            console.log("err=" + e.toString());

            //create new uid
            this.uid = this.genUUID();
            console.log("uid="+this.uid);
            let uidObj = {uid: this.uid};
            fs.writeFileSync(this.uidFileName, JSON.stringify(uidObj), 'utf8');
        }
    }
}
