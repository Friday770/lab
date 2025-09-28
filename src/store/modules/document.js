import { getAllEntries, getAllFields, getAllAuthors, getAllTags, getFieldsByEId } from '@/api/document'
import { getDocumentByPageCondition, getDocumentByPageFavoriteLiterature } from '@/api/document'

const getDefaultState = () => {
  return {
    allEntries: [],
    allFields: [],
    entriesToRequiredFields: {},
    entriesToOptionalFields: {},
    allAuthors: [],
    allTags: [],
    documents: []
  }
}

const state = getDefaultState()

const mutations = {
  SAVE_ENTRIES: (state, entries) => {
    state.allEntries = entries
  },
  SAVE_FIELDS: (state, fields) => {
    state.allFields = fields
  },
  SAVE_ENTRIES_TO_FIELDS: (state, entriesToField) => {
    state.entriesToRequiredFields = entriesToField.required
    state.entriesToOptionalFields = entriesToField.optional
  },
  SAVE_TAGS: (state, tags) => {
    state.allTags = tags
  },
  SAVE_AUTHORS: (state, authors) => {
    state.allAuthors = authors
  },
  SAVE_DOCUMENTS: (state, documents) => {
    state.documents = documents
  }
}

const actions = {
  getAllEntries({ commit, state }) {
    return new Promise((resolve, reject) => {
      getAllEntries().then((response) => {
        commit('SAVE_ENTRIES', response.data)
        resolve()
      }).catch(error => {
        reject(error)
      })
    })
  },
  getAllFields({ commit, state }) {
    return new Promise((resolve, reject) => {
      getAllFields().then((response) => {
        commit('SAVE_FIELDS', response.data)
        resolve()
      }).catch(error => {
        reject(error)
      })
    })
  },
  getEntriesToFields({ commit, state }) {
    return new Promise((resolve, reject) => {
      const processEntries = () => {
        const entriesToField = {
          required: {},
          optional: {}
        }
        const promises = state.allEntries.map(entry => {
          return getFieldsByEId(entry.id).then(response => {
            entriesToField.required[entry.id] = response.data.Required
            entriesToField.optional[entry.id] = response.data.Optional
          })
        })
        Promise.all(promises).then(() => {
          commit('SAVE_ENTRIES_TO_FIELDS', entriesToField)
          resolve()
        }).catch(() => {
          reject()
        })
      }
      if (state.allEntries.length === 0) {
        getAllEntries().then((response) => {
          commit('SAVE_ENTRIES', response.data)
          processEntries()
        }).catch(error => {
          reject(error)
        })
      } else {
        processEntries()
      }
    })
  },
  getAllAuthors({ commit, state }) {
    return new Promise((resolve, reject) => {
      getAllAuthors().then((response) => {
        commit('SAVE_AUTHORS', response.data)
        resolve()
      }).catch(error => {
        reject(error)
      })
    })
  },
  getAllTags({ commit, state }) {
    return new Promise((resolve, reject) => {
      getAllTags().then((response) => {
        commit('SAVE_TAGS', response.data)
        resolve()
      }).catch(error => {
        reject(error)
      })
    })
  },
  getDocumentByPageCondition({ commit, state }, docs) {
    return new Promise((resolve, reject) => {
      getDocumentByPageCondition(docs).then((response) => {
        commit('SAVE_DOCUMENTS', response.data)
        resolve(response.data)
      }).catch(error => {
        reject(error)
      })
    })
  },
  getDocumentByPageFavoriteLiterature({ commit, state }, docs) {
    return new Promise((resolve, reject) => {
      getDocumentByPageFavoriteLiterature(docs).then((response) => {
        commit('SAVE_DOCUMENTS', response.data)
        resolve(response.data)
      }).catch(error => {
        reject(error)
      })
    })
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}

