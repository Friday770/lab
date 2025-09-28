import request from '@/utils/request'

export function getUserGroup(data) {
  return request({
    url: '/user/userGroup/query/',
    method: 'post',
    data: data
  })
}

export function addUserGroup(data) {
  return request({
    url: '/user/userGroup/save',
    method: 'post',
    data: data
  })
}

export function deleteUserGroup(ids) {
  return request({
    url: '/user/userGroup/delete/' + ids,
    method: 'delete'
  })
}
