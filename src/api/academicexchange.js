import request from '@/utils/request'

// 获取所有学术活动
export function getAllAcademics(data) {
  return request({
    url: '/academic/all',
    method: 'post',
    data: data
  })
}

// 根据关键字搜索学术活动
export function searchAcademics(keyword) {
  return request({
    url: '/academic/search',
    method: 'get',
    params: { keyword }
  })
}

// 添加新的学术活动
export function addAcademic(data) {
  return request({
    url: '/academic/add',
    method: 'put',
    data: data
  })
}

// 更新学术活动
export function updateAcademic(data) {
  return request({
    url: '/academic/update',
    method: 'put',
    data: data
  })
}

// 根据 ID 删除学术活动
export function deleteAcademic(id) {
  return request({
    url: `/academic/delete/${id}`,
    method: 'delete'
  })
}
