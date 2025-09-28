import request from '@/utils/request'

export function getChatRoom(data) {
  return request({
    url: '/chatRoom/query',
    method: 'post',
    data: data
  })
}

export function saveChatRoom(data) {
  return request({
    url: '/chatRoom/save',
    method: 'post',
    data: data
  })
}

export function deleteChatRoom(deleteIDs) {
  return request({
    url: '/chatRoom/delete/' + deleteIDs,
    method: 'delete'
  })
}

export function updateChatRoom(data) {
  return request({
    url: '/chatRoom/update',
    method: 'put',
    data: data
  })
}
