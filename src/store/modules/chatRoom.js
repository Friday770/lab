import { getChatRoom } from '@/api/chatRoom'

const getDefaultState = () => {
  return {
    chatRoomInfo: []
  }
}

const state = getDefaultState()

const mutations = {
  SAVE_CHATROOM: (state, chatRooms) => {
    state.chatRoomInfo = chatRooms
  }
}

const actions = {
  // get ChatRoom
  getChatRoom({ commit }, conditionData) {
    return new Promise((resolve, reject) => {
      getChatRoom(conditionData).then((response) => {
        commit('SAVE_CHATROOM', response.data)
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

