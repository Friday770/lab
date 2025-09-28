import axios from 'axios'
import { MessageBox, Message } from 'element-ui'
import store from '@/store'
import { getSecret, getToken, setSecret, setToken } from '@/utils/auth'

// success code
const successCode = [20001, 20021, 20011, 20031, 20041, 20051, 20061, 20071, 20081]
const messageSuccessCode = [20001, 20021, 20011, 20031, 20051, 20061, 20071, 20081]
// const messageErrCode = [50006, 50005, 50014]

// create an axios instance
const service = axios.create({
  baseURL: process.env.VUE_APP_BASE_API, // url = base url + request url
  withCredentials: true, // send cookies when cross-domain requests
  timeout: 0 // request timeout
})

// request interceptor
service.interceptors.request.use(
  config => {
    // do something before request is sent

    if (store.getters.token) {
      // let each request carry token
      // ['X-Token'] is a custom headers key
      // please modify it according to the actual situation
      config.headers['X-TOKEN'] = getToken()
    }
    if (store.getters.secret) {
      // let each request carry token
      // ['X-SECRET'] is a custom headers key
      // please modify it according to the actual situation
      config.headers['X-SECRET'] = getSecret()
    }
    return config
  },
  error => {
    // do something with request error
    // console.log(error) // for debug
    return Promise.reject(error)
  }
)

// response interceptor
service.interceptors.response.use(
  /**
   * If you want to get http information such as headers or status
   * Please return  response => response
  */

  /**
   * Determine the request status by custom code
   * Here is just an example
   * You can also judge the status by HTTP Status Code
   */

  /*
  20001 登录成功 20000 登陆失败
  20011 注销成功 20010 注销失败
  20021 添加成功 20020 添加失败
  20031 删除成功 20030 删除失败
  20041 查询成功 20040 查询失败
  20051 更新成功 20050 更新失败
  20061 上传成功 20060 上传失败
  20071 下载成功 20070 下载失败
  20081 邮件成功 20080 邮件失败
  50001 系统异常（服务器程序自身异常）
  50002 操作异常（客户端不当业务导致服务器异常）
  50003 服务器其他未知异常
  50005 没有访问权限
  50006 未认证
  50014 TOKEN_TIMEOUT，TOKEN过期失效
  */
  response => {
    if (response.request.responseType === 'blob') {
      judgeErrorByResponseType(response)
      return response
    }
    if (response.headers['x-token'] !== undefined && response.headers['x-token'] !== null) {
      setToken(response.headers['x-token'])
    }
    if (response.headers['x-secret'] !== undefined && response.headers['x-secret'] !== null) {
      setSecret(response.headers['x-secret'])
    }
    const res = response.data
    if (!successCode.includes(res.code)) {
      // 50008: Illegal token; 50012: Other clients logged in; 50014: Token expired;
      if (res.code === 50008 || res.code === 50012 || res.code === 50014) {
        // to re-login
        MessageBox.alert(' 您的登录凭证已过期，请重新登陆', '注销提示', {
          confirmButtonText: '重新登陆',
          // cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          store.dispatch('user/resetToken').then(() => {
            location.reload()
          })
        })
      } else {
        Message({
          message: res.message || 'Error',
          type: 'error',
          duration: 3 * 1000
        })
      }
      return Promise.reject(new Error(res.message || 'Error'))
    } else {
      // console.log(response.headers['x-token'])
      // console.log(response.headers['x-token'] !== undefined && response.headers['x-token'] !== null)
      if (messageSuccessCode.includes(res.code)) {
        Message({
          message: res.message,
          type: 'success',
          duration: 2 * 1000
        })
      }
      return res
    }
  },
  error => {
    // console.log('err' + error) // for debug
    Message({
      message: error.message,
      type: 'error',
      duration: 5 * 1000
    })
    return Promise.reject(error)
  }
)

// blob异常判断
function judgeErrorByResponseType(response) {
  return new Promise((resolve, reject) => {
    if (response.headers['content-type'] && response.headers['content-type'].includes('json')) {
      const { data } = response
      const reader = new FileReader()
      reader.onload = () => {
        const { result } = reader
        const errorInfos = JSON.parse(result)
        Message({
          message: errorInfos.message || 'Error',
          type: 'error',
          duration: 3 * 1000
        })
        reject(new Error(errorInfos.message))
      }
      reader.onerror = err => {
        reject(err)
      }
      reader.readAsText(data)
    } else {
      resolve(response)
    }
  })
}

export default service
