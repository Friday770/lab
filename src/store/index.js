import Vue from 'vue'
import Vuex from 'vuex'
import getters from './getters'
import app from './modules/app'
import permission from './modules/permission'
import settings from './modules/settings'
import user from './modules/user'
import users from './modules/users'
import activities from './modules/activities'
import files from './modules/files'
import document from './modules/document'
import seminar from './modules/seminar'
import chatRoom from './modules/chatRoom'
import tagsView from './modules/tagsView'

Vue.use(Vuex)

const store = new Vuex.Store({
  modules: {
    app,
    activities,
    permission,
    settings,
    user,
    users,
    files,
    seminar,
    document,
    chatRoom,
    tagsView
  },
  getters
})

export default store
