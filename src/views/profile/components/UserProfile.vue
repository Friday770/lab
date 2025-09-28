<template>
  <div class="container" v-if="showDetail">
    <div class="user-profile">
      <!-- 下载进度条 -->
      <el-dialog
        title="加载/下载进度"
        :visible.sync="downloadProgressDialogVisible"
      >
        <el-alert
          v-if="downloadProgress < 100"
          show-icon
          title="正在加载/下载中，请耐心等待..."
          type="info"
        />
        <el-progress v-if="downloadProgress < 100" :percentage="downloadProgress" color="#409eff" />
        <el-alert
          v-if="downloadProgress === 100"
          show-icon
          title="下载完成，正在处理文件，请勿关闭此窗口..."
          type="success"
        />
        <el-progress v-if="downloadProgress === 100" :percentage="downloadProgress" color="#9ACD32" />
      </el-dialog>

      <el-drawer :visible.sync="trainViewDialogVisible" append-to-body size="75%">
        <PDFViewer :url="trainPDFUrl" />
      </el-drawer>      <!-- 返回按钮 -->
      <div class="back-button-container">
        <el-button @click="goBack" class="back-button" icon="el-icon-arrow-left">
          <span>返回</span>
        </el-button>
      </div>

      <!-- 内容外层容器 -->
      <div class="content-wrapper">
        <!-- 左侧内容 -->
        <div class="left-content">
          <!-- 个人信息展示 -->
          <el-card style="margin-bottom:20px;">
            <div slot="header" class="clearfix">
              <span>个人信息</span>
            </div>
            <div class="user-profile">
              <div class="box-center">
                <pan-thumb :image="userBlobUrl" :height="'150px'" :width="'150px'" :hoverable="false">
                  <div>欢迎您</div>
                  {{ user.name }}
                </pan-thumb>
              </div>
              <div class="box-center">
                <div class="user-name text-center">{{ user.name }}</div>
              </div>
              <div v-if="user.roleId.includes(2)" class="box-center" style="margin-top: -10px">
                <div class="user-role text-center text-muted" style="color: red">{{ user.rank }}</div>
              </div>
              <div v-else class="box-center" style="margin-top: -10px">
                <div class="user-role text-center text-muted" style="color: red">{{ user.roleszh.join(',') }}</div>
              </div>
            </div>

            <div class="user-bio">
              <!-- 账号、E-mail等信息展示 -->
              <div class="user-education user-bio-section">
                <div class="user-bio-section-header"><el-icon class="el-icon-user" /><span>账号</span></div>
                <div class="user-bio-section-body">
                  <div class="text-muted">
                    {{ user.username }}
                  </div>
                </div>
              </div>
              <!-- 其他个人信息展示 -->
              <div class="user-education user-bio-section">
                <div class="user-bio-section-header"><svg-icon icon-class="email" /><span>E-mail</span></div>
                <div class="user-bio-section-body">
                  <div class="text-muted">
                    {{ user.email }}
                  </div>
                </div>
              </div>
              <div class="user-education user-bio-section">
                <div class="user-bio-section-header"><el-icon class="el-icon-mobile-phone" /><span>电话号码</span></div>
                <div class="user-bio-section-body">
                  <div class="text-muted">
                    {{ user.telephone }}
                  </div>
                </div>
              </div>
              <div class="user-education user-bio-section">
                <div class="user-bio-section-header"><svg-icon icon-class="education" /><span>自我介绍</span></div>
                <div class="user-bio-section-body">
                  <div class="text-muted">
                    {{ user.introduction }}
                  </div>
                </div>
              </div>
              <div class="user-education user-bio-section">
                <div class="user-bio-section-header"><el-icon class="el-icon-s-home" /><span>居住地址</span></div>
                <div class="user-bio-section-body">
                  <div class="text-muted">
                    {{ user.address }}
                  </div>
                </div>
              </div>
              <div class="user-education user-bio-section">
                <div class="user-bio-section-header"><svg-icon icon-class="guide" /><span>研究方向</span></div>
                <div class="user-bio-section-body">
                  <div class="text-muted">
                    {{ user.researchInterests }}
                  </div>
                </div>
              </div>
              <div v-if="user.roleszh.includes('硕士毕业生') || user.roleszh.includes('博士毕业生')" class="user-education user-bio-section">
                <div class="user-bio-section-header"><el-icon class="el-icon-office-building" /><span>毕业去向</span></div>
                <div class="user-bio-section-body">
                  <div class="text-muted">
                    {{ user.workplace }}
                  </div>
                </div>
              </div>
            </div>
          </el-card>
        </div>

        <!-- 右侧内容 -->
        <div class="right-content">
          <!-- 模块展示 -->
          <el-divider content-position="left">
            <span class="main-divider">学术进展</span>
          </el-divider>
          <!-- 培养环节 -->
          <el-card class="section-card" v-if="!user.roleszh.includes('教师')" style="margin-bottom:20px;">
            <div class="section-header">
              <h3>培养环节</h3>
              <el-icon class="el-icon-s-claim"></el-icon>
            </div>
            <div class="section-content">
              <el-table :data="trainingStages" border style="width: 100%" height="200" align="center">
                <el-table-column prop="typeName" label="环节类型" width="150" align="center"></el-table-column>
                <el-table-column prop="title" label="题目" align="center"></el-table-column>
                <el-table-column width="200" label="操作" align="center">
                  <template #default="scope">
                    <el-button size="mini" type="primary" @click="viewDetails(scope.row)">查看</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-card>          <!-- 成果展示 -->
          <el-card class="section-card achievement-section">
            <div class="section-header">
              <h3>成果展示</h3>
              <el-icon class="el-icon-s-flag"></el-icon>
            </div>
            <div class="section-content">
              <el-row :gutter="20">
                <el-col :span="6" v-for="(achievement, index) in achievements" :key="index">
                  <el-card class="achievement-card" shadow="hover">
                    <div class="achievement-content">
                      <h4>{{ achievement.title }}</h4>
                      <p><strong>类型：</strong>{{ achievement.typeName }}</p>
                      <el-button size="mini" type="primary" @click="viewDetails(achievement)">查看</el-button>
                    </div>
                  </el-card>
                </el-col>
              </el-row>
            </div>
          </el-card>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import PanThumb from '@/components/PanThumb';
import { fetchImage } from '@/api/image';
import { fetchInformation } from '@/api/user';
import { getFilesByIds, downloadFileCheckByIDs, downloadFileByIDs } from '@/api/upload';
import PDFViewer from '@/views/public/PDFViewer';

export default {
  components: { PanThumb, PDFViewer },
  props: {
    showDetail: {
      type: Boolean,
      default: true,
    },
    user: {
      type: Object,
      default: () => ({
        id: '',
        name: '',
        username: '',
        email: '',
        address: '',
        avatar: '',
        role: [],
        roleId: [],
        roleszh: [],
        telephone: '',
        birthday: '',
        workplace: '',
        researchInterests: '',
        dingtalkId: '',
        introduction: '',
        rank: '',
      }),
    },
  },
  data() {
    return {
      selectTrainCondition: {
        uid: '',
        supervisor: [],
        tid: [],
        tagids: [],
        tlogic: '1',
        roleids: []
      },
      userBlobUrl: '',
      trainingStages: [], // 默认为空
      achievements: [],   // 默认为空
      downloadProgressDialogVisible: false,
      downloadProgress: 0,
      trainViewDialogVisible: false,  // 控制显示train
      trainPDFUrl: '',    // train的最终版本的url
    };
  },
  watch: {
    user: {
      handler() {
        this.loadImage(this.user.avatar);
      },
      immediate: true,
    },
  },
  mounted() {
    this.loadImage(this.user.avatar);
    this.fetchData();  // 页面加载时调用 fetchData 获取数据
  },
  methods: {
    goBack() {
      this.$emit('go-back');
      //   this.$router.go(-1); // 返回到上一页面
    },
    async fetchData() {
      let uid = this.user.id;

      const dataToSend = {};
      dataToSend.uid = this.selectTrainCondition.uid;
      dataToSend.tids = this.selectTrainCondition.tid;
      dataToSend.supervisor = this.selectTrainCondition.supervisor;
      dataToSend.tagids = this.selectTrainCondition.tagids;
      dataToSend.tlogic = this.selectTrainCondition.tlogic;
      dataToSend.roleids = this.selectTrainCondition.roleids;

      // 调用 API 获取信息并更新 trainingStages
      const res = await fetchInformation(uid, dataToSend);
      if (res && res.data) {
        // 初始化培养环节和成果展示数组
        this.trainingStages = [];
        this.achievements = [];

        // 根据typeName字段筛选并分别放入对应数组
        res.data.forEach(item => {
          if (item.typeName && item.typeName.includes('成果-')) {
            this.achievements.push(item);
            console.log(item)
          } else {
            this.trainingStages.push(item);
          }
        });

        this.$nextTick(() => {
          console.log("Fetched Training Stages:", this.trainingStages);
          console.log("Fetched Achievements:", this.achievements);
        });
      } else {
        console.error('Data format error:', res);
      }
    },
    async loadImage(url) {
      try {
        if (url.includes('null')) {
          this.userBlobUrl = '';
          return;
        }
        await fetchImage(url).then((res) => {
          this.userBlobUrl = URL.createObjectURL(res.data);
        });
      } catch (error) {
        console.error('There has been a problem with your fetch operation:', error);
      }
    },
    async viewDetails(item) {
      let check = {}
      await getFilesByIds([item.last]).then(res => {
        check.fileLink = res.data[0].fileLink
        if (check.fileLink.substring(check.fileLink.lastIndexOf('.')) !== '.pdf') {
          this.$message({
            message: '压缩文件格式暂不支持预览',
            type: 'error'
          })
          return
        }
        console.log('check.fileLink1: ', check.fileLink)
        downloadFileCheckByIDs([item.last]).then((res1) => {
          this.downloadProgressDialogVisible = true
          downloadFileByIDs(res1.data, (e) => {
            this.downloadProgress = Math.round(e.loaded / e.total * 100)
          }).then((res2) => {
            console.log('res2:', res2)
            this.trainPDFUrl = this.getObjectURL(res2.data)
            console.log('this.trainPDFUrl:', this.trainPDFUrl)
            setTimeout(() => {
              this.downloadProgressDialogVisible = false
              this.downloadProgress = 0
            }, 1000)
          }).catch(() => {
          })
        })
        this.trainViewDialogVisible = true
      })
    },
    getObjectURL(file) {
      let url = null
      if (window.createObjectURL !== undefined) { // basic
        url = window.createObjectURL(file)
      } else if (window.webkitURL !== undefined) { // webkit or chrome
        try {
          url = window.webkitURL.createObjectURL(file)
        } catch (error) {
          console.log('An error happend in getObjectURL')
        }
      } else if (window.URL !== undefined) { // mozilla(firefox)
        try {
          url = window.URL.createObjectURL(file)
        } catch (error) {
          console.log('An error happend in getObjectURL')
        }
      }
      return url
    }
  },
};
</script>

<style lang="scss" scoped>
.main-divider {
  font-weight: bold;
  font-style: oblique; /* 加倾斜字体 */
  color: #ffffff;
  background-color: #000000;
  padding: 5px 10px; /* 内边距 */
  border-radius: 5px; /* 圆角边框 */
}

.el-divider {
  margin: 20px 0; /* 调整外边距 */
  border-color: #ddd;
}

.el-divider__text {
  background-color: #fff;
  color: #333;
  padding: 0 10px; /* 文字内边距 */
  font-size: 20px; /* 文字大小 */
}

.container {
  padding: 10px 80px; /* 增加左右边距 */
}

.content-wrapper {
  display: flex;
  justify-content: space-between;
  flex-wrap: nowrap; /* 确保盒子并排显示 */
  align-items: stretch; /* 确保左右两侧高度一致 */
}

.left-content {
  flex: 0 0 40%; /* 左侧内容占40%宽度，不允许缩放 */
  max-width: 100%; /* 限制最大宽度为100% */
  margin-right: 20px; /* 右边距 */
  display: flex;
  flex-direction: column; /* 使左侧内容也使用flex布局 */
}

.left-content .el-card {
  height: 835px; /* 固定高度与右边卡片对齐 */
  display: flex;
  flex-direction: column;
}

.left-content .el-card .el-card__body {
  flex: 1; /* 让卡片内容填充剩余空间 */
  display: flex;
  flex-direction: column;
}

.left-content .el-card:hover {
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2); /* 鼠标悬停时的阴影效果 */
}

.right-content {
  flex: 0 0 60%; /* 右侧内容占60%宽度，不允许缩放 */
  max-width: 100%; /* 限制最大宽度为100% */
  display: flex;
  flex-direction: column; /* 垂直排列 */
}

@media screen and (max-width: 1300px) {
  .content-wrapper {
    flex-wrap: wrap; /* 当宽度小于 1300px 时允许换行 */
    flex-direction: column; /* 垂直排列 */
  }

  .left-content {
    flex: 1; /* 占满宽度 */
    margin-right: 0; /* 去掉右边距 */
    margin-bottom: 20px; /* 添加下边距 */
  }

  .right-content {
    flex: 1; /* 占满宽度 */
    margin-left: 0; /* 去掉左边距 */
  }
}

.section-card {
  width: 100%; /* 确保卡片宽度占满容器 */
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1); /* 添加阴影 */
  border-radius: 8px; /* 圆角边框 */
  margin-bottom: 20px; /* 添加一些外边距 */
  height: 387px; /* 固定高度300px */
  display: flex;
  flex-direction: column;
}

.achievement-section {
  margin-bottom: 0; /* 移除最后一个卡片的底部外边距 */
}

.section-card:hover {
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2); /* 鼠标悬停时的阴影效果 */
}

.section-header {
  background-color: #f0f0f0; /* 背景颜色 */
  color: #333; /* 字体颜色 */
  padding: 15px; /* 内边距 */
  font-size: 20px; /* 字体大小 */
  font-weight: bold; /* 加粗字体 */
  border-radius: 8px 8px 0 0; /* 圆角边框 */
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.section-header h3 {
  margin: 0; /* 去掉默认的外边距 */
}

.section-header .el-icon {
  font-size: 24px; /* 图标大小 */
  color: #333; /* 图标颜色 */
}

.section-content {
  padding: 20px; /* 内边距 */
  border-radius: 0 0 8px 8px; /* 圆角边框 */
  background-color: #fff; /* 背景颜色 */
  flex: 1; /* 高度自动分配 */
  overflow: auto; /* 处理溢出内容，显示滚动条 */
}

.user-profile-card {
  height: 100%; /* 左侧个人信息卡片高度 */
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1); /* 添加阴影 */
  border-radius: 8px; /* 圆角边框 */
}

.box-center {
  margin: 0 auto;
  display: table;
}

.text-muted {
  color: #777;
}

.user-profile {
  .user-name {
    font-weight: bold;
  }

  .box-center {
    padding-top: 10px;
  }

  .user-role {
    padding-top: 10px;
    font-weight: 400;
    font-size: 14px;
  }

  .box-social {
    padding-top: 30px;

    .el-table {
      border-top: 1px solid #dfe6ec;
    }
  }

  .user-follow {
    padding-top: 20px;
  }
}

.user-bio {
  margin-top: 20px;
  color: #606266;

  span {
    padding-left: 4px;
  }

  .user-bio-section {
    font-size: 14px;
    padding: 15px 0;

    .user-bio-section-header {
      border-bottom: 1px solid #dfe6ec;
      padding-bottom: 10px;
      margin-bottom: 10px;
      font-weight: bold;
    }
  }
}

.achievement-card {
  margin-bottom: 15px;
  height: 180px; /* 增加高度到180px */
}

.achievement-content {
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 10px; /* 减少内边距到10px */
}

.achievement-content h4 {
  margin: 0 0 12px 0; /* 调整标题底部边距 */
  font-size: 16px;
  font-weight: bold;
  line-height: 1.6; /* 增加行距 */
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
}

.achievement-content p {
  margin: 0; /* 移除默认边距 */
  color: #666;
  font-size: 14px;
  line-height: 1.8; /* 增加行距 */
  flex: 1; /* 让类型信息占据中间空间 */
  display: flex;
  align-items: center; /* 垂直居中对齐 */
}

.achievement-content .el-button {
  margin-top: auto; /* 按钮自动推到底部 */
  align-self: flex-start; /* 按钮左对齐 */
}

.back-button-container {
  margin-bottom: 20px;
  display: flex;
  justify-content: flex-start;
}

.back-button {
  background: linear-gradient(135deg, #409eff 0%, #1890ff 100%);
  border: none;
  border-radius: 25px;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 600;
  color: white;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
  cursor: pointer;
}

.back-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
  background: linear-gradient(135deg, #1890ff 0%, #409eff 100%);
}

.back-button:active {
  transform: translateY(0);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
}

.back-button i {
  margin-right: 8px;
  font-size: 18px;
}

.back-button span {
  font-size: 16px;
  letter-spacing: 0.5px;
}
</style>
