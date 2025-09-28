import request from '@/utils/request'

export function startChat(flag, ids, question) {
  return request({
    url: '/azureChatGPT/chat/' + flag + '/' + ids,
    timeout: 0,
    method: 'post',
    data: question
  })
}

export function getRecord(data) {
  return request({
    url: '/chatGPT/record',
    method: 'post',
    data: data
  })
}
export function exportRecord(data) {
  return request({
    url: '/chatGPT/exportRecord',
    method: 'post',
    data: data,
    responseType: 'blob'
  })
}

export function stopChat() {
  return request({
    url: '/azureChatGPT/stopSSE',
    method: 'get'
  })
}
