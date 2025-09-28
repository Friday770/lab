import request from '@/utils/request'

export function getAppraiseByUid(uid) {
  return request({
    url: '/appraise/getAppraiseByUid/' + uid,
    method: 'get'
  })
}

export function getAppraiseByForid(forid) {
  return request({
    url: '/appraise/getAppraiseByForid/' + forid,
    method: 'get'
  })
}

export function handleResultById(id) {
  return request({
    url: '/appraise/handleResult/' + id,
    method: 'get'
  })
}

export function handleResultGroup(id) {
  return request({
    url: '/appraise/handleResultGroup/' + id,
    method: 'get'
  })
}

export function saveAppraise(data) {
  return request({
    url: '/appraise/save',
    method: 'post',
    data: data
  })
}
