import request from '@/utils/request'

export function getMessagesByUid(uid) {
  return request({
    url: '/message/query/' + uid,
    method: 'get'
  })
}

export function updateMessageById(data) {
  return request({
    url: '/message/update',
    method: 'put',
    data: data
  })
}

export function deleteMessagesByIds(ids) {
  return request({
    url: '/message/delete/' + ids,
    method: 'delete'
  })
}

export function getMessagesType() {
  return request({
    url: '/message/queryType',
    method: 'get'
  })
}

export function deleteMessagesType(deleteIDs) {
  return request({
    url: '/message/deleteType/' + deleteIDs,
    method: 'delete'
  })
}

export function addMessagesType(data) {
  return request({
    url: '/message/addType',
    method: 'post',
    data: data
  })
}

export function sendMessage(data) {
  return request({
    url: '/message/send/',
    method: 'post',
    data: data
  })
}
