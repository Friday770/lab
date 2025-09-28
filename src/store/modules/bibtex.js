import { getAllEntries, getFieldsByEId } from '@/api/bibtex'

const getDefaultState = () => {
  return {
    allEntries: [],
    requiredFields: [],
    optionalFields: []
  }
}

const state = getDefaultState()

const mutations = {
  SAVE_ENTRIES: (state, entries) => {
    state.allEntries = entries
  },
  SAVE_FIELDS: (state, fields) => {
    state.requiredFields = fields['Required']
    state.optionalFields = fields['Optional']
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
  getFieldsByEId({ commit, state }, id) {
    return new Promise((resolve, reject) => {
      getFieldsByEId(id).then((response) => {
        commit('SAVE_FIELDS', response.data)
        resolve()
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

