import request from '@/utils/request'

export function getUserDefine(data) {
  return request({
    url: '/userDefine/queryUserDefine',
    method: 'post',
    data: data
  })
}

export function saveUserDefine(data) {
  return request({
    url: '/userDefine/saveUserDefine',
    method: 'post',
    data: data
  })
}

