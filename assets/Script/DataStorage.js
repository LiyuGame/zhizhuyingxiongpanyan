
var DataStorage = {

    dataExist(dataName)
    {
        if(CC_WECHATGAME)
        {
            let data = wx.getStorageSync(dataName);
            if (data.length === 0)
            {
                return false;
            }
            else
            {
                return true;
            }
        }
        else
        {
            let data = cc.sys.localStorage.getItem(dataName);
            if (data === null)
            {
                return false;
            }
            else
            {
                return true;
            }
        }
        return false;
    },

    save(dataName, data)
    {
        if(CC_WECHATGAME)
        {
            wx.setStorageSync(dataName, data);
        }
        else
        {
            cc.sys.localStorage.setItem(dataName, JSON.stringify(data));
        }
    },

    load(dataName)
    {
        if(CC_WECHATGAME)
        {
            let data = wx.getStorageSync(dataName);
            if (data.length !== 0)
            {
                return data;
            }
        }
        else
        {
            let dataStr = cc.sys.localStorage.getItem(dataName);
            if (dataStr !== null)
            {
                let data = JSON.parse(dataStr);
                return data;
            }
        }
        return null;
    },

    dataExistInFile(dataName)
    {

        //文件是否存在
        let fs = wx.getFileSystemManager();
        try
        {
            let fileName = wx.env.USER_DATA_PATH + "/" + dataName;
            fs.accessSync(fileName);
            return true;
        }
        catch (e)
        {
            //文件不存在
            return false;
        }

        return false;
    },

    saveToFile(dataName, data)
    {

        //wx文件
        let fs = wx.getFileSystemManager();
        let fileName = wx.env.USER_DATA_PATH + "/" + dataName;
        try
        {
            fs.writeFileSync(fileName, JSON.stringify(data), 'utf8');
        }
        catch (e)
        {
            console.log("err=" + e.toString());
        }

    },

    loadFromFile(dataName)
    {

        let fs = wx.getFileSystemManager();
        let fileName = wx.env.USER_DATA_PATH + "/" + dataName;
        let str = fs.readFileSync(fileName, 'utf8');
        let dataObj = JSON.parse(str);
        return dataObj;

    },

}
module.exports = DataStorage;
