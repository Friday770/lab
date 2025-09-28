import request from '@/utils/request'
import { ex } from '@fullcalendar/core/internal-common'
export function getAllEntries() {
  return request({
    url: '/document/getAllEntries',
    method: 'get'
  })
}

export function getAllFields() {
  return request({
    url: '/document/getAllFields',
    method: 'get'
  })
}

export function getAllTags() {
  return request({
    url: '/document/getAllTags',
    method: 'get'
  })
}
export function getAllAuthors() {
  return request({
    url: '/document/getAllAuthors',
    method: 'get'
  })
}

export function getDocumentByPageCondition(data) {
  return request({
    url: '/document/getDocumentByPageCondition?' + 'currentPage=' + data.currentPage + '&pageSize=' + data.pageSize,
    method: 'post',
    data: data.condition
  })
}

export function saveDocument(data) {
  return request({
    url: '/document/saveDocument',
    method: 'post',
    data: data
  })
}

export function updateDocumentById(data) {
  return request({
    url: '/document/updateDocumentById',
    method: 'put',
    data: data
  })
}

export function deleteDocumentByIds(ids) {
  return request({
    url: '/document/deleteDocumentByIds/' + ids,
    method: 'delete'
  })
}

export function getFieldsByEId(id) {
  return request({
    url: '/document/getFieldsByEId/' + id,
    method: 'get'
  })
}

export function deleteAuthorsByIds(ids) {
  return request({
    url: '/document/deleteAuthors/' + ids,
    method: 'delete'
  })
}

export function deleteTagsByIds(ids) {
  return request({
    url: '/document/deleteTags/' + ids,
    method: 'delete'
  })
}

export function getFavoriteLiteraturesByUID(uid) {
  return request({
    url: '/document/getFavoriteLiteraturesByUID/' + uid,
    method: 'get'
  })
}

export function getFavoriteLiteratureByID(id) {
  return request({
    url: '/document/getFavoriteLiteratureByID/' + id,
    method: 'get'
  })
}
export function createFavoriteLiterature(favoriteLiterature) {
  return request({
    url: '/document/createFavoriteLiterature',
    method: 'post',
    data: favoriteLiterature
  })
}

export function updateFavoriteLiterature(favoriteLiterature) {
  return request({
    url: '/document/updateFavoriteLiterature',
    method: 'put',
    data: favoriteLiterature
  })
}

export function deleteFavoriteLiteraturesByIDs(ids) {
  return request({
    url: '/document/deleteFavoriteLiteraturesByIDs/' + ids,
    method: 'delete'
  })
}

export function deleteFavoriteLiteratureByID(id) {
  return request({
    url: '/document/deleteFavoriteLiteratureByID/' + id,
    method: 'delete'
  })
}

export function getDocumentByPageFavoriteLiterature(data) {
  return request({
    url: '/document/getDocumentByPageFavoriteLiterature?' + 'currentPage=' + data.currentPage + '&pageSize=' + data.pageSize,
    method: 'post',
    data: data.favoriteLiterature
  })
}

export function addDocumentToFavoriteLiterature(did, favoriteLiterature) {
  return request({
    url: '/document/addDocumentToFavoriteLiterature/' + did,
    method: 'post',
    data: favoriteLiterature
  })
}

export function removeDocumentFromFavoriteLiterature(did, favoriteLiterature) {
  return request({
    url: '/document/removeDocumentFromFavoriteLiterature/' + did,
    method: 'delete',
    data: favoriteLiterature
  })
}
export function addRate(did,score){
  return request({
    url: '/document/addRate?' + 'documentId='+did + '&score=' + score,
    method: 'post'
  })
}

export function deleteRate(did){
  return request({
    url: '/document/deleteRate?' + did,
    method: 'delete'
  })
}

export function getAverageScore(did) {
  return request({
    url: '/document/getAverageScore/'+did,
    method: 'get'
  })
}

export function getDocumentsWithAverageScore() {
  return request({
    url: '/document/getDocumentsWithAverageScore',
    method: 'get'
  })
}

// 对文献评论
export function addCommentToDocument(content,did) {
  return request({
    url: '/document/addCommentToDocument/'+did,
    method: 'post',
    data: {content}
  })
}
export function getCommentsByDocumentId(did) {
  return request({
    url: '/document/getCommentsByDocumentId/' + did,
    method: 'get'
  })
}

export function deleteCommentById(id) {
  return request({
    url: '/document/deleteCommentById/' + id,
    method: 'delete'
  })
}

export function getLiteraturePopularity() {
  return request({
    url: '/document/getLiteraturePopularity',
    method: 'get',
  })
}

export function getPopularityByTid(tid) {
  return request({
    url: '/document/getPolarityByTid/' + tid,
    method: 'get',
  })
}

