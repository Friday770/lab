import request from '@/utils/request'

export function getChatRoomMenu(data) {
  return request({
    url: '/chatRoomMenu/query',
    method: 'post',
    data: data
  })
}

export function getChatType(data) {
  return request({
    url: '/chatRoomMenu/queryChatType',
    method: 'post',
    data: data
  })
}

export function getChatRoomMenuByPage(data) {
  return request({
    url: '/chatRoomMenu/getChatRoomMenuByPage?' + 'currentPage=' + data.currentPage + '&pageSize=' + data.pageSize,
    method: 'post',
    data: data.condition
  })
}

export function saveChatRoomMenu(data) {
  return request({
    url: '/chatRoomMenu/save',
    method: 'post',
    data: data
  })
}

export function saveChatType(data) {
  return request({
    url: '/chatRoomMenu/saveChatType',
    method: 'post',
    data: data
  })
}

export function deleteChatRoomMenu(deleteIDs) {
  return request({
    url: '/chatRoomMenu/delete/' + deleteIDs,
    method: 'delete'
  })
}

export function deleteChatType(deleteIDs) {
  return request({
    url: '/chatRoomMenu/deleteChatType/' + deleteIDs,
    method: 'delete'
  })
}
