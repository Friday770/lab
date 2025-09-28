<template>
  <div>
    <!-- 新建话题表单 -->
    <el-dialog title="发布话题" :visible.sync="createChatFlag">
      <el-form ref="chatRoomMenuFormRef" :model="chatRoomMenuForm" :rules="chatRoomMenuFormRules" label-width="80px">
        <el-form-item label="话题名称" prop="title">
          <el-input v-model="chatRoomMenuForm.title" autocomplete="off" />
        </el-form-item>
        <el-row :gutter="5">
          <el-col :span="12">
            <el-form-item label="话题类型" prop="type">
              <el-select v-model="chatRoomMenuForm.type" filterable allow-create default-first-option popper-class="popperClass" :popper-append-to-body="false" placeholder="请输入或选择话题类型">
                <el-option v-for="item in chatTypeList" :key="item.id" :label="item.type" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="匿名发布">
              <el-checkbox-group v-model="chatRoomMenuForm.checkbox">
                <el-checkbox label="匿名发布" name="anonymity" />
              </el-checkbox-group>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="createChatFlag = false">取 消</el-button>
        <el-button type="primary" @click="addChatRoomMenu('chatRoomMenuFormRef')">确 定</el-button>
      </div>
    </el-dialog>

    <div style="width: 98%; margin: 0 auto; margin-top: 20px">
      <el-input v-model="searchTitle" style="width: 300px; margin-right: 15px" placeholder="请输入标题部分字段" clearable />
      <el-date-picker v-model="searchDate" type="daterange" style="margin-right: 15px" format="yyyy 年 MM 月 dd 日" value-format="yyyy-MM-dd" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" />
      <el-button-group>
        <el-button type="primary" icon="el-icon-search" @click="initComments">
          查询
        </el-button>
        <el-button type="success" icon="el-icon-s-promotion" @click="openDialogForm">
          新建话题
        </el-button>
        <el-button type="danger" icon="el-icon-close" @click="clearSearchFilter">
          重置筛选
        </el-button>
      </el-button-group>
    </div>
    <el-table :key="menuTable" v-loading="tableLoading" :data="menu" @filter-change="filterChange">
      <el-table-column prop="title" label="话题" align="center" :show-overflow-tooltip="true">
        <template slot-scope="scope">
          <el-button type="text" @click="handleBrowse(scope.row.id)">
            <span style="color: #006699">{{ scope.row.title }}</span>
          </el-button>
        </template>
      </el-table-column>
      <el-table-column prop="date" label="发布日期" width="200" sortable align="center">
        <template slot-scope="scope">
          {{ getMyTime(scope.row.date) }}
        </template>
      </el-table-column>
      <el-table-column prop="name" label="发布人" width="150" align="center">
        <template slot-scope="scope">
          <!-- {{ scope.row.anonymity ? scope.row.anonymityName : toUserName(scope.row.uid) }} -->
          <el-tag type="success"> {{ scope.row.anonymity ? '匿名' : toUserName(scope.row.uid) }}</el-tag>
          <!-- {{ scope.row.anonymity ? '匿名' : toUserName(scope.row.uid) }} -->
        </template>
      </el-table-column>
      <el-table-column prop="type" label="类型" :filters="typeFilter" column-key="filterTag" :filter-method="filterHandler" width="150" align="center">
        <template slot-scope="scope">
          <!-- <el-tag> {{ getTypeById(scope.row.type) }}</el-tag> -->
          <el-tag> {{ chatTypeList.find(item => item.id === scope.row.type) ? chatTypeList.find(item => item.id === scope.row.type).type : '' }}</el-tag>
          <!-- <span style="color: #006699">{{ scope.row.type }}</span> -->
        </template>
      </el-table-column>
      <el-table-column prop="commentNumber" label="评论次数" width="80" align="center">
        <template slot-scope="scope">
          <span style="color: #006699">{{ scope.row.commentNumber }}</span>
        </template>
      </el-table-column>
      <el-table-column align="center" label="操作" width="280px">
        <template slot-scope="scope">
          <el-button type="success" @click="handleBrowse(scope.row.id)">查看</el-button>
          <!-- <el-button type="primary" @click="handleDownload(scope.row)">下载</el-button> -->
          <el-button v-if="isAuthor(scope.row.uid)" type="danger" @click="handleDelete(scope.row)">删除</el-button>
          <el-button v-else type="danger" disabled>删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <MyPagination ref="childPagination" style="margin-top: 10px; text-align: center" :top-current-page="currentPage" @selectByPage="initComments" />
    <div>
      <p :interval="1000">当前时间：{{ current }}</p>
    </div>
  </div>

</template>

<script>
import MyPagination from '@/views/public/MyPagination'
import { getTeacherList } from '@/api/user'
import { getChatRoom, deleteChatRoom } from '@/api/chatRoom'
import { getChatRoomMenu, getChatType, getChatRoomMenuByPage, saveChatRoomMenu, saveChatType, deleteChatRoomMenu } from '@/api/chatRoomMenu'

const baiJiaXing = ['赵', '钱', '孙', '李', '周', '吴', '郑', '王', '冯', '陈', '楮', '卫', '蒋', '沈', '韩', '杨', '朱', '秦', '尤', '许', '何', '吕', '施', '张', '孔', '曹', '严', '华', '金', '魏', '陶', '姜', '戚', '谢', '邹', '喻', '柏', '水', '窦', '章', '云', '苏', '潘', '葛', '奚', '范', '彭', '郎', '鲁', '韦', '昌', '马', '苗', '凤', '花', '方', '俞', '任', '袁', '柳', '酆', '鲍', '史', '唐', '费', '廉', '岑', '薛', '雷', '贺', '倪', '汤', '滕', '殷', '罗', '毕', '郝', '邬', '安', '常', '乐', '于', '时', '傅', '皮', '卞', '齐', '康', '伍', '余', '元', '卜', '顾', '孟', '平', '黄', '和', '穆', '萧', '尹', '姚', '邵', '湛', '汪', '祁', '毛', '禹', '狄', '米', '贝', '明', '臧', '计', '伏', '成', '戴', '谈', '宋', '茅', '庞', '熊', '纪', '舒', '屈', '项', '祝', '董', '梁', '杜', '阮', '蓝', '闽', '席', '季', '麻', '强', '贾', '路', '娄', '危', '江', '童', '颜', '郭', '梅', '盛', '林', '刁', '锺', '徐', '丘', '骆', '高', '夏', '蔡', '田', '樊', '胡', '凌', '霍', '虞', '万', '支', '柯', '昝', '管', '卢', '莫', '经', '房', '裘', '缪', '干', '解', '应', '宗', '丁', '宣', '贲', '邓', '郁', '单', '杭', '洪', '包', '诸', '左', '石', '崔', '吉', '钮', '龚', '程', '嵇', '邢', '滑', '裴', '陆', '荣', '翁', '荀', '羊', '於', '惠', '甄', '麹', '家', '封', '芮', '羿', '储', '靳', '汲', '邴', '糜', '松', '井', '段', '富', '巫', '乌', '焦', '巴', '弓', '牧', '隗', '山', '谷', '车', '侯', '宓', '蓬', '全', '郗', '班', '仰', '秋', '仲', '伊', '宫', '宁', '仇', '栾', '暴', '甘', '斜', '厉', '戎', '祖', '武', '符', '刘', '景', '詹', '束', '龙', '叶', '幸', '司', '韶', '郜', '黎', '蓟', '薄', '印', '宿', '白', '怀', '蒲', '邰', '从', '鄂', '索', '咸', '籍', '赖', '卓', '蔺', '屠', '蒙', '池', '乔', '阴', '郁', '胥', '能', '苍', '双', '闻', '莘', '党', '翟', '谭', '贡', '劳', '逄', '姬', '申', '扶', '堵', '冉', '宰', '郦', '雍', '郤', '璩', '桑', '桂', '濮', '牛', '寿', '通', '边', '扈', '燕', '冀', '郏', '浦', '尚', '农', '温', '别', '庄', '晏', '柴', '瞿', '阎', '充', '慕', '连', '茹', '习', '宦', '艾', '鱼', '容', '向', '古', '易', '慎', '戈', '廖', '庾', '终', '暨', '居', '衡', '步', '都', '耿', '满', '弘', '匡', '国', '文', '寇', '广', '禄', '阙', '东', '欧', '殳', '沃', '利', '蔚', '越', '夔', '隆', '师', '巩', '厍', '聂', '晁', '勾', '敖', '融', '冷', '訾', '辛', '阚', '那', '简', '饶', '空', '曾', '毋', '沙', '乜', '养', '鞠', '须', '丰', '巢', '关', '蒯', '相', '查', '后', '荆', '红', '游', '竺', '权', '逑', '盖', '益', '桓', '公']
const tianGan = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
const diZhi = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']

// var limitConnect = 0;
// init();
// function init() {
// var ws = new WebSocket('ws://172.24.80.172:8443/websocket');
// console.log(ws)
// // 获取连接状态
// console.log('ws连接状态：' + ws.readyState);
// //监听是否连接成功
// ws.onopen = function () {
//     console.log('ws连接状态：' + ws.readyState);
//     limitConnect = 0;
//     //连接成功则发送一个数据
//     ws.send('我们建立连接啦');
// }
// // 接听服务器发回的信息并处理展示
// ws.onmessage = function (data) {
//     console.log('接收到来自服务器的消息：');
//     console.log(data);
//     //完成通信后关闭WebSocket连接
//     // ws.close();
// }
// // 监听连接关闭事件
// ws.onclose = function () {
//     // 监听整个过程中websocket的状态
//     console.log('ws连接状态：' + ws.readyState);
// reconnect();
// }
// // 监听并处理error事件
// ws.onerror = function (error) {
//     console.log(error);
// }
// }
// function reconnect() {
//     limitConnect ++;
//     console.log("重连第" + limitConnect + "次");
//     setTimeout(function(){
//         // init();
//     },2000);
// }

export default {
  name: 'ChatRoomMenu',
  components: {
    MyPagination
  },
  data() {
    return {
      props: { multiple: true, children: 'student' },
      current: new Date(), // 时间
      menuTable: 0,
      selectedId: 0,
      chatRoomShow: true,
      cardLoading: true,
      userList: [],
      teacherLists: [],
      studentLists: [],
      comments: [],
      menu: [],
      currentPage: 1,
      searchTitle: '',
      searchDate: '',
      tableLoading: false,
      typeFilter: [],
      createChatFlag: false,
      chatRoomMenuFormRules: {
        title: [
          { required: true, message: '话题不能为空', trigger: 'blur' }
        ],
        type: [
          { required: true, message: '类型不能为空', trigger: 'blur' }
        ]
      },
      chatRoomMenuForm: {
        title: '',
        type: '',
        checkbox: false
      },
      chatTypeList: []
    }
  },
  computed: {
  },
  watch: {
    firstCommentChecklist(newValue, oldValue) {
      if (oldValue.includes('指定可见') && !newValue.includes('指定可见')) {
        this.firstCommentSelect = []
      }
    }
  },
  created() {
    setInterval(() => {
      // this.showNotification()
      this.current = new Date()
    }, 1000)
    this.getUserLists()
    this.$nextTick(() => {
      this.initComments()
    })
    // this.getUsers()
    // this.getUserLists()
  },
  mounted() {
    this.init()
  },
  inject: ['reload'], // 注入
  methods: {
    init() {
      // await this.getUserLists()
      // await this.initComments()
      setTimeout(() => {
        // this.addComments()
        this.cardLoading = false
      }, 500)
      // console.log(this.userList)
    },
    initComments() {
      this.tableLoading = true
      // this.typeFilter = filter.filterTag
      const conditionData = {
      }
      // console.log(this.$refs.childPagination)
      // console.log(this.typeFilter)
      // console.log('1', typeof(this.typeFilter) === Object ? this.typeFilter.filterTag : this.typeFilter)
      const pageConditionData = {
        condition: {
          title: this.searchTitle,
          // typeList: typeof(this.typeFilter) === Object ? this.typeFilter.filterTag : this.typeFilter,
          // typeList: this.typeFilter || this.typeFilter.length ? this.typeFilter : [],
          date: this.searchDate ? this.searchDate[0] : null,
          date2: this.searchDate ? this.searchDate[1] : null
          // tid: this.typeChosen
        },
        currentPage: this.$refs.childPagination.currentPage,
        pageSize: this.$refs.childPagination.pageSize
      }
      getChatType(conditionData).then((response) => {
        this.chatTypeList = response.data
      })
      getChatRoom(conditionData).then((response) => {
        // console.log('response', response)
        // console.log(response.data)
        this.comments = response.data
      })
      getChatRoomMenu(conditionData).then((response) => {
        this.typeFilter = [...new Set(response.data.map(item => item.type))]
        this.typeFilter = this.typeFilter.map((type, index) => ({ text: this.chatTypeList.find(item => item.id === type).type, value: type }))
      })
      getChatRoomMenuByPage(pageConditionData).then(response => {
        // console.log(response)
        this.menu = response.data.rows
        this.$refs.childPagination.totalCount = response.data.totalCount
        this.comments = []
        setTimeout(() => {
          this.tableLoading = false
        }, 300)
      })
    },
    getUserLists() {
      // console.log('getUserLists')
      getTeacherList().then((res) => {
        // console.log('getTeacherLists')
        this.teacherLists = res.data ? res.data : []
        // this.selectedTeacher = this.teacherLists[0].id
        for (let i = 0; i < this.teacherLists.length; i++) {
          this.studentLists.push({ value: i, teacher: this.teacherLists[i], label: this.teacherLists[i].name, student: [] })
          this.studentLists[i].student.push({ value: 1, label: '博士研究生', student: [] })
          this.studentLists[i].student.push({ value: 2, label: '硕士研究生', student: [] })
        }
        this.studentLists.push({ value: this.teacherLists.length, label: '教师组', student: [] })
        for (let i = 0; i < this.teacherLists.length; i++) {
          this.studentLists[this.teacherLists.length].student.push({ value: i, label: this.teacherLists[i].name })
        }
        // console.log(this.studentLists.length)
        this.getStudentLists()
      }).catch(() => {
      })
    },
    getStudentLists() {
      // console.log('getStudentLists')
      this.$store.dispatch('users/getAllUsersNoPages').then((res) => {
        // console.log('res', res)
        this.vmUserList = res
        // console.log('res', res)
        for (let i = 0; i < this.vmUserList.length; i++) {
          if (this.vmUserList[i].roleszh.includes('博士研究生') || this.vmUserList[i].roleszh.includes('硕士研究生')) {
            for (let j = 0; j < this.teacherLists.length; j++) {
              if (this.vmUserList[i].supervisor === this.studentLists[j].teacher.id) {
                if (this.vmUserList[i].roleszh.includes('博士研究生')) {
                  this.studentLists[j].student[0].student.push({ value: this.vmUserList[i].id, label: this.vmUserList[i].name })
                } else {
                  this.studentLists[j].student[1].student.push({ value: this.vmUserList[i].id, label: this.vmUserList[i].name })
                }
              }
            }
          }
        }
        for (let i = 0; i < this.$store.getters.users.rows ? this.$store.getters.users.rows.length : 0; i++) {
          if (this.$store.getters.users.rows[i].roleszh.includes('博士研究生') || this.$store.getters.users.rows[i].roleszh.includes('硕士研究生')) {
            var user = {
              id: this.$store.getters.users.rows[i].id,
              name: this.$store.getters.users.rows[i].name
            }
            this.userList.push(user)
          }
        }
        const newArr = this.vmUserList.filter((item, index) => {
          return item.roleszh === '博士研究生' || item.roleszh === '硕士研究生'
        })
        this.vmUserList = newArr
        // console.log(this.$store.getters.users)
        // console.log('stu', this.studentLists)
      }).catch(() => {
      })
    },
    getMyTime(timestamp) {
      const date = new Date(timestamp)
      const Y = date.getFullYear() + '-'
      const M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1) + '-'
      const D = (date.getDate() < 10 ? '0' + date.getDate() : date.getDate()) + ' '
      const h = (date.getHours() < 10 ? '0' + date.getHours() : date.getHours()) + ':'
      const m = (date.getMinutes() < 10 ? '0' + date.getMinutes() : date.getMinutes()) + ':'
      const s = date.getSeconds() < 10 ? '0' + date.getSeconds() : date.getSeconds()
      return Y + M + D + h + m + s
    },
    getMyTime2(timestamp) {
      var date = new Date(timestamp)
      var year = date.getFullYear()
      var month = date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1
      var day = date.getDate() < 10 ? '0' + date.getDate() : date.getDate()
      return year + '年' + month + '月' + day + '日 '
    },
    addChatRoomMenu() {
      if (this.chatTypeList.findIndex(item => item.id === this.chatRoomMenuForm.type) !== -1) {
        this.$refs['chatRoomMenuFormRef'].validate((valid) => {
          if (valid) {
            const loading = this.$loading({
              lock: true,
              text: 'Loading'
            })
            const conditionData = {
              'type': this.chatRoomMenuForm.type,
              'date': this.getMyTime(this.current),
              'uid': this.$store.getters.id,
              'anonymity': this.chatRoomMenuForm.checkbox ? 1 : 0,
              'anonymityName': this.getAnonymityName(),
              'title': this.chatRoomMenuForm.title
            }
            saveChatRoomMenu(conditionData).then((response) => {
            })
            setTimeout(() => {
              loading.close()
              this.reload()
            }, 500)
          } else {
            return false
          }
        })
      } else {
        const conditionData = {
          'type': this.chatRoomMenuForm.type
        }
        saveChatType(conditionData).then((response) => {
          this.$refs['chatRoomMenuFormRef'].validate((valid) => {
            if (valid) {
              const loading = this.$loading({
                lock: true,
                text: 'Loading'
              })
              const conditionChatRoomData = {
                'type': response.data,
                'date': this.getMyTime(this.current),
                'uid': this.$store.getters.id,
                'anonymity': this.chatRoomMenuForm.checkbox ? 1 : 0,
                'anonymityName': this.getAnonymityName(),
                'title': this.chatRoomMenuForm.title
              }
              saveChatRoomMenu(conditionChatRoomData).then((response) => {
              })
              setTimeout(() => {
                loading.close()
                this.reload()
              }, 500)
            } else {
              return false
            }
          })
        })
      }
    },
    toUserName(uid) {
      if (uid) {
        const userArr = this.$store.getters.users
        for (var i = 0; i < userArr.length; i++) {
          if (userArr[i].id === uid) {
            return userArr[i].name
          }
        }
        return '缓冲中'
      } else {
        return ''
      }
    },
    toNameList(uidList) {
      if (uidList.length === 0) {
        return '全部可见'
      } else if (uidList.length) {
        var userNameArr = []
        for (let i = 0; i < uidList.length; i++) {
          userNameArr.push(this.toUserName(parseInt(uidList[i])))
        }
        return userNameArr
      } else {
        return ''
      }
    },
    toUserAvatar(uid) {
      if (uid) {
        const userArr = this.$store.getters.users
        for (var i = 0; i < userArr.length; i++) {
          if (userArr[i].id === uid) {
            return userArr[i].avatar
          }
        }
        return this.anonymityAvatar
      } else {
        return ''
      }
    },
    isAuthor(uid) {
      if (this.$store.getters.roles.includes('admin')) {
        return true
      } else if (uid === this.$store.getters.id) {
        return true
      } else {
        return false
      }
    },
    // jump() {
    //   this.$router.push({
    //     path: '/chatRoom/menu',
    //     query: {
    //       indexData:
    //     }
    //   })
    // },
    handleBrowse(browseIndex) {
      this.$router.push({ path: '/chatRoom/public', query: { indexData: browseIndex }})
    },
    handleDelete(deleteRow) {
      if (deleteRow.commentNumber) {
        const ids = []
        const conditionData = {
        }
        getChatRoom(conditionData).then((response) => {
          var commentsList = response.data
          for (let i = 0; i < commentsList.length; i++) {
            if (commentsList[i].tid === deleteRow.id) {
              ids.push(commentsList[i].id)
            }
            for (let j = 0; j < commentsList[i].sons.length; j++) {
              if (commentsList[i].sons[j].tid === deleteRow.id) {
                ids.push(commentsList[i].sons[j].id)
              }
            }
          }
        })
        this.$confirm('此操作将删除此话题以及话题中的所有评论及回复，该操作无法撤销，是否继续？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          deleteChatRoom(ids).then((response) => {
            deleteChatRoomMenu(deleteRow.id).then((response) => {
              this.initComments(this.selectedId)
            })
          })
        }).catch(() => {
        })
      } else {
        this.$confirm('此操作将删除此话题，该操作无法撤销，是否继续？', '提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          deleteChatRoomMenu(deleteRow.id).then((response) => {
            this.initComments(this.selectedId)
          })
        }).catch(() => {
        })
      }
    },
    getAnonymityName() {
      var anonymityName = baiJiaXing[Math.floor((Math.random() * baiJiaXing.length))] + tianGan[Math.floor((Math.random() * tianGan.length))] + diZhi[Math.floor((Math.random() * diZhi.length))]
      return anonymityName
    },
    clearSearchFilter() {
      this.searchTitle = ''
      this.searchDate = ''
      setTimeout(() => {
        this.initComments()
      }, 0)
    },
    filterHandler(value, row, column) {
      const property = column['property']
      return row[property] === value
      // return true
    },
    filterChange(filter) {
      // this.typeFilter = filter.filterTag
      // this.initComments()
    },
    openDialogForm() {
      this.createChatFlag = true
    }
  }
}
</script>

<style>
@import "../../assets/chatRoom_css/chatRoom.css";
  .el-table .chatroom-success-row {
    background: #d2edf77e;
  }
  .el-scrollbar__wrap {
    overflow-x: hidden;
  }
  .el-scrollbar__bar.is-horizontal {
    display: none;
  }
  .el-select-dropdown.el-popper {
    padding-bottom: 6px;
  }
  .el-select-dropdown .el-scrollbar .el-scrollbar__wrap {
    overflow: scroll!important;
  }
  .el-table-filter__checkbox-group {
    padding-bottom: 25px;
  }
</style>

<style scoped>
 /* 评论框 */
 .head {
   margin-top: 15px;
   /* position: relative; */
   height: 75px;
   border-radius: 5px;
 }
 .head img {
   width: 55px;
   height: 55px;
   border-radius: 50%;
   /* position: absolute; */
   margin-top: 10px;
   /* left: 13px; */
 }
 /* 评论框 */
 .head input {
   height: 45px;
   border-radius: 5px;
   outline: none;
   width: 100%;
   font-size: 14px;
   /* padding: 0 20px; */
   border: 2px solid skyblue;
 }
 /* 发布评论按钮 */
 .head button {
   width: 100px;
   height: 40px;
   /* border: 0; */
   /* border-radius: 5px; */
   font-size: 14px;
   /* font-weight: 500; */
   /* color: #fff; */
   /* background-color: rgb(118, 211, 248); */
   cursor: pointer;
   /* letter-spacing: 2px; */
 }
 /* 评论内容区域 */
 .content .first {
   /* display: flex; */
   width: 95%;
   position: relative;
   padding: 10px 10px 0px 0;
   text-align: left;
 }
 .first .first-img {
   flex: 1;
   text-align: center;
   margin-top: 10px;
 }
 .first img {
   margin-top: 12px;
   margin-left: 10px;
   width: 50px;
   height: 50px;
   border-radius: 50%;
 }
 .first-username,
 .second-username {
   color: #504f4f;
 }
 .first-content {
   flex: 9;
 }
 .first-time,
 .second-time {
   color: #767575;
 }
 .first-comment,
 .second-comment {
   /* margin-top: 5px; */
   padding-bottom: 5px;
   position: static;
   line-height: 1.5;
 }
 /* 右边点赞和评论 */
 .first-right,
 .second-right {
   position: absolute;
   right: 1%;
   top: 10px;
 }
 .first-right button,
 .second-right button {
   padding: 8px 12px 8px 12px;
 }
 .first-right span,
 .second-right span {
   margin-right: 20px;
   cursor: pointer;
 }
 /* 删除评论 */
 .delete:hover {
   color: red;
 }
 .comments:hover {
   color: red;
 }
 /* 评论字体图标 */
 .comments::before {
   /* 想使用的icon的十六制编码，去掉&#x之后的 */
   /* 必须加 */
   /* font-family: "iconfont"; */
   margin-right: 4px;
   font-size: 14px;
 }
 /* 点赞字体图标 */
 .praise::before {
   /* 想使用的icon的十六制编码，去掉&#x之后的 */
   /* content: "\ec7f"; */
   /* 必须加 */
   /* font-family: "iconfont"; */
   margin-right: 4px;
   font-size: 14px;
 }
 .second {
   background-color: #f3f3f3;
   margin-top: 10px;
 }
 .second li {
   padding: 10px 10px 10px 0;
   border-bottom: 1px solid rgb(237, 237, 237);
 }
 .second .top {
   display: flex;
   position: relative;
 }
 .second-img {
   flex: 1;
   text-align: center;
   margin-top: 10px;
 }
 .to_reply {
   color: rgb(106, 106, 106);
 }
 .second-content {
   flex: 9;
 }
 .second .reply_li {
   margin-left: 70px;
 }
 /* 评论框 */
 .reply-comment {
   margin: 0 0 0 10;
 }
 .reply-comment input {
   height: 40px;
   border-radius: 5px;
   outline: none;
   width: 100%;
   font-size: 14px;
   padding: 0 20px;
   /* border: 2px solid #f8f8f8; */
   border: 2px solid skyblue;
 }
 /* 发布评论按钮 */
 .reply-comment button {
   width: 100px;
   height: 40px;
   /* border: 0; */
   /* border-radius: 5px; */
   font-size: 14px;
   /* font-weight: 200; */
   /* color: #fff; */
   /* background-color: rgb(118, 211, 248); */
   cursor: pointer;
   /* letter-spacing: 2px; */
   margin-left: 20px;
 }
 /* 评论点赞颜色 */
 .comment-like {
   color: red;
 }
 .el-divider--horizontal{
     margin: 0 2px;
     /* background: 0 0; */
     /* border-top: 1px dashed #e8eaec; */
 }
</style>
