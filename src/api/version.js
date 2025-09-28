import request from '@/utils/request'

export function getAllVersions() {
  return request({
    url: '/version/getAllVersions',
    method: 'get'
  })
}

export function getAllContributions(data) {
  return request({
    url: '/version/getContributions',
    method: 'post',
    data: data
  })
}

export function saveContribution(data) {
  return request({
    url: '/version/saveContribution',
    method: 'post',
    data: data
  })
}

export function updateContribution(data) {
  return request({
    url: '/version/updateContribution',
    method: 'put',
    data: data
  })
}

export function deleteContributionByIds(deleteIDs) {
  return request({
    url: '/version/deleteContribution/' + deleteIDs,
    method: 'delete'
  })
}
