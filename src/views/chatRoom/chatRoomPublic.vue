<template>
  <el-container style="min-height: 50vh">
    <el-aside width="600px">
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

      <!-- 编辑讨论/评论/回复表单 -->
      <el-dialog title="编辑讨论/评论/回复" :visible.sync="editCommentFlag">
        <el-form ref="editCommentFormRef" :model="editCommentForm" label-width="80px">
          <el-form-item label="编辑内容" prop="title">
            <el-input v-model="editCommentForm.content" autocomplete="off" />
          </el-form-item>
          <el-row :gutter="130">
            <el-col :span="6">
              <el-form-item label="匿名发布">
                <el-checkbox-group v-model="editCommentForm.anonymity">
                  <el-checkbox label="匿名发布" name="anonymity" />
                </el-checkbox-group>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="指定可见">
                <el-checkbox-group v-model="editCommentForm.visibleFlag">
                  <el-checkbox label="指定可见" name="visibleFlag" />
                </el-checkbox-group>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="所属话题">
                <el-select v-model="editCommentForm.tid" popper-class="popperClass" clearable :popper-append-to-body="false" placeholder="选择以更改所属话题">
                  <el-option v-for="item in menu" :key="item.id" :label="item.title" :value="item.id" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="5">
            <el-col :span="24">
              <el-form-item label="可见列表">
                <el-collapse-transition>
                  <div>
                    <el-cascader
                      v-if="editCommentForm.visibleFlag"
                      slot="append"
                      v-model="editCommentForm.visibleMap"
                      :options="studentLists"
                      :props="props"
                      style="width: 100%"
                      :show-all-levels="false"
                      filterable
                      clearable
                    />
                    <el-input
                      v-else
                      placeholder="当前可见范围为：全部可见"
                      :disabled="true"
                    />
                  </div>
                </el-collapse-transition>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
        <div slot="footer" class="dialog-footer">
          <el-button @click="editCommentFlag = false">取 消</el-button>
          <el-button type="primary" @click="edit()">确 定</el-button>
        </div>
      </el-dialog>

      <el-card style="margin: 20px 20px; width: 560px; height: 760px;">
        <div style="margin: 0 0 15px 0;">
          <el-divider><i class="el-icon-arrow-down" /> 当前话题</el-divider>
        </div>
        <el-descriptions v-if="menu.find(item => item.id === selectedId)" style="margin-top: 20px; height: 55px; font-size: 12px;" :column="2">
          <el-descriptions-item label="发布者">{{ menu.find(item => item.id === selectedId)["anonymity"] ? menu.find(item => item.id === selectedId)["anonymityName"] + '(匿名)' : toUserName(menu.find(item => item.id === selectedId)["uid"]) }}</el-descriptions-item>
          <el-descriptions-item label="发布日期">{{ getMyTime2(menu.find(item => item.id === selectedId)["date"]) }}</el-descriptions-item>
          <el-descriptions-item label="类型"><el-tag size="mini">{{ chatTypeList.find(item => item.id === menu.find(itemB => itemB.id === selectedId)["type"]) ? chatTypeList.find(item => item.id === menu.find(itemB => itemB.id === selectedId)["type"]).type : '' }}</el-tag></el-descriptions-item>
          <el-descriptions-item label="评论次数">
            <span v-if="commentNumberLoading">
              <i class="el-icon-loading" />
            </span>
            <span v-else>
              {{ commentNumber }}
            </span>
          </el-descriptions-item>
        </el-descriptions>
        <div v-else class="block">
          <el-tag type="warning" style="white-space: normal; height:60px;">
            注意：当前暂未选择指定话题，正在浏览<span style="color: brown">全部讨论</span>模块；如需浏览指定话题请在<span style="color: brown">话题列表</span>内点击相应话题；如需其他操作请在<span style="color: brown">操作栏</span>中进行操作。
          </el-tag>
        </div>
        <div style="margin: 20px 0 20px 0;">
          <el-divider><i class="el-icon-arrow-down" /> 操作栏</el-divider>
        </div>
        <div>
          <el-button-group>
            <el-button size="mini" icon="el-icon-s-home" @click="jump">浏览全部话题</el-button>
            <!-- <el-button size="mini" icon="el-icon-s-home" @click="getCommentsByTid(0)">浏览全部讨论</el-button> -->
            <!-- <router-link to="/notification/information" style="color: #0a84ff; font-size: 15px; margin-left: 15px"> ← 返回通知主页 </router-link> -->
            <el-button size="mini" icon="el-icon-s-promotion" @click="openDialogForm">新建话题</el-button>
          </el-button-group>
        </div>
        <div style="margin: 20px 0 10px 0;">
          <el-divider><i class="el-icon-arrow-down" /> 话题列表</el-divider>
        </div>
        <div style="height: 480px; margin-top: 20px;">
          <el-table
            class="el-table-filter"
            :data="menu"
            :row-style="{height: '30px'}"
            :cell-style="{padding: '0'}"
            style="width: 100%"
            height="650"
            size="small"
            :row-class-name="tableRowClassName"
            :header-cell-style="{fontSize:'12px',fontWeight:900}"
          >
            <el-table-column prop="name" label="发布人" width="80" align="center">
              <template slot-scope="scope">
                <!-- {{ scope.row.anonymity ? scope.row.anonymityName : toUserName(scope.row.uid) }} -->
                {{ scope.row.anonymity ? '匿名' : toUserName(scope.row.uid) }}
              </template>
            </el-table-column>
            <el-table-column prop="date" label="发布日期" sortable width="110" align="center">
              <template slot-scope="scope">
                {{ getMyTime2(scope.row.date) }}
              </template>
            </el-table-column>
            <el-table-column prop="type" label="类型" width="80" align="center">
              <template slot-scope="scope">
                <el-tag size="mini">{{ chatTypeList.find(item => item.id === scope.row.type) ? chatTypeList.find(item => item.id === scope.row.type).type : '' }}</el-tag>
                <!-- <span style="color: #006699">{{ scope.row.type }}</span> -->
              </template>
            </el-table-column>
            <el-table-column prop="title" label="话题" align="center" :show-overflow-tooltip="true">
              <template slot-scope="scope">
                <el-button type="text" size="mini" @click="getCommentsByTid(scope.row.id)">
                  <span style="color: #006699">{{ scope.row.title }}</span>
                </el-button>
              </template>
            </el-table-column>
            <el-table-column prop="type" label="评论次数" width="80" align="center">
              <template slot-scope="scope">
                <span style="color: #006699">{{ scope.row.commentNumber }}</span>
              </template>
            </el-table-column>
            <!-- <MyPagination ref="childPagination" style="margin-top: 10px; text-align: center" :top-current-page="currentPage" @selectByPage="initComments" /> -->
            <!-- <p slot="append" style="text-align:center; line-height:50px;" v-loading="loading"><a href="javascript:;"  @click="getMData()" class="blue01">点击加载更多</a></p> -->
          </el-table>
        </div>
      </el-card>
    </el-aside>
    <el-main style="padding: 0%;">
      <transition name="el-fade-in-linear">
        <div v-show="chatRoomShow">
          <el-scrollbar style="height: 790px">
            <div style="letter-spacing: 0px; padding-bottom: 0px;">
              <div class="content">
                <el-timeline style="padding: 0%;">
                  <!-- 一级评论 -->
                  <!-- <div > -->
                  <div class="block">
                    <el-timeline-item v-for="(item, index) in filteredComments" :key="index" :timestamp="item.date" placement="top" class="first">
                      <el-card v-loading="cardLoading" element-loading-background="rgba(255, 255, 255, 1)" style="min-width: 500px;">
                        <div class="first-content">
                          <el-container>
                            <el-aside width="80px">
                              <a href="javascript:;" class="first-img">
                                <!-- 如果当前用户有头像则显示头像,没有则显示默认头像 -->
                                <img v-if="item.anonymity" :src="anonymityAvatar" alt="">
                                <img v-else :src="toUserAvatar(item.uid)" alt="">
                              </a>
                            </el-aside>
                            <el-main style="padding: 0">
                              <el-row>
                                <el-col :span="12">
                                  <!-- 一级评论用户昵称 -->
                                  <h3 v-if="item.anonymity" class="first-username">{{ item.anonymityName + '(匿名)' }}</h3>
                                  <h3 v-else class="first-username">{{ toUserName(item.uid) }}</h3>
                                  <!-- 一级评论发布时间 -->
                                  <span class="first-time">{{ item.date }}</span>
                                </el-col>
                                <el-col :span="12">
                                  <div
                                    class="first-right"
                                    @mouseleave="delete_leave(item)"
                                    @mouseover="delete_after(item)"
                                  >
                                    <el-button-group>
                                      <el-button v-if="isAuthor(item.uid)" type="danger" icon="el-icon-delete" @click="comment_delete(item, '父级')" />
                                      <el-button v-else type="danger" icon="el-icon-delete" disabled />
                                      <el-button v-if="isAuthor(item.uid)" type="success" icon="el-icon-edit" @click="comment_edit(item, '父级')" />
                                      <el-button v-else type="success" icon="el-icon-edit" disabled />
                                      <el-button type="primary" icon="el-icon-chat-square" @click="comment_input(item)">
                                        <span style="font-size: 12px; margin: 0;">{{ item.sons.length }}</span>
                                      </el-button>
                                      <el-button v-if="item.sons !== undefined && (item.sons).length > 0 && !item.listShow" type="primary" icon="el-icon-arrow-down" @click="comment_show(item)" />
                                      <el-button v-if="item.sons !== undefined && (item.sons).length > 0 && item.listShow" type="primary" icon="el-icon-arrow-up" @click="comment_show(item)" />
                                    </el-button-group>
                                  </div>
                                </el-col>
                              </el-row>
                            </el-main>
                          </el-container>
                          <!-- 一级评论评论内容 -->
                          <p style="height: auto; margin-bottom: 0px;">
                            <el-tooltip placement="top">
                              <div slot="content" style="max-width: 500px; line-height: 1.5;">
                                {{ item.visibleList === undefined ? '' : toNameList(item.visibleList) }}
                              </div>
                              <el-tag v-if="item.visibleList !== undefined && toNameList(item.visibleList) === '全部可见'" size="small" effect="light" :hit="true" :disable-transitions="true" type="success"><i class="el-icon-circle-check" /> 全部可见</el-tag>
                              <el-tag v-else-if="item.visibleList === undefined" size="small" effect="light" :hit="true" :disable-transitions="true" type="info"><i class="el-icon-loading" /> 数据缓冲</el-tag>
                              <el-tag v-else size="small" effect="light" :hit="true" :disable-transitions="true" type="danger"><i class="el-icon-remove-outline" /> 指定可见</el-tag>
                            </el-tooltip>
                            <el-tag v-if="item.tid && menu.length !== 0 && chatTypeList.length !== 0" size="small" effect="light" :hit="true" :disable-transitions="true"> {{ chatTypeList.find(item => item.id === menu.find(itemB => itemB.id === selectedId)["type"]) ? chatTypeList.find(item => item.id === menu.find(itemB => itemB.id === selectedId)["type"]).type : '' }}</el-tag>
                            <el-tag v-else size="small" effect="light" :hit="true" :disable-transitions="true" type="info"> 话题未分组</el-tag>
                            <!-- <el-tag v-if="!item.state" size="small" effect="light" :hit="true" :disable-transitions="true"><i class="el-icon-remove-outline" /> 进行中</el-tag> -->
                            <!-- <el-tag v-else size="small" effect="light" :hit="true" :disable-transitions="true" type="success"><i class="el-icon-circle-check" /> 已完成</el-tag> -->
                          </p>
                          <div style="padding-top: 15px; padding-bottom: 15px">
                            <span style="height: auto;" class="first-comment">
                              {{ item.content }}
                            </span>
                          </div>
                          <!-- 回复一级评论 -->
                          <el-collapse-transition>
                            <div v-if="item.replyDisplay">
                              <el-input
                                ref="input"
                                v-model="childComments"
                                type="text"
                                placeholder="请输入评论内容 . . ."
                                @keyup.enter="reply_submit(item, '父级', index)"
                                @blur="lose(item)"
                              >
                                <el-checkbox-group slot="prepend" v-model="childCommentsCheckbox">
                                  <el-checkbox label="匿名评论" />
                                </el-checkbox-group>
                                <el-button slot="append" @click="reply_submit(item, '父级', index)">发表评论</el-button>
                              </el-input>
                            </div>
                          </el-collapse-transition>
                          <!-- 次级评论 -->
                          <div class="second">
                            <ul style="margin-bottom: 0px; margin-left: -45px">
                              <el-collapse-transition>
                                <div v-if="item.listShow">
                                  <div v-for="(sons, sons_index) in item.sons" :key="sons_index">
                                    <el-divider />
                                    <div class="top">
                                      <!-- 次级评论头像,该用户没有头像则显示默认头像 -->
                                      <a href="JavaScript:;" class="second-img">
                                        <!-- 如果当前用户有头像则显示头像,没有则显示默认头像 -->
                                        <img v-if="sons.anonymity" :src="anonymityAvatar" alt="">
                                        <img v-else :src="toUserAvatar(sons.uid)" alt="">
                                      </a>
                                      <div class="second-content">
                                        <!-- 次级评论用户昵称 -->
                                        <h3 v-if="sons.anonymity" class="second-username">{{ sons.anonymityName + '(匿名)' }}</h3>
                                        <h3 v-else class="second-username">{{ toUserName(sons.uid) }}</h3>
                                        <div>
                                          <!-- 次级评论评论时间 -->
                                          <span class="second-time">{{ sons.date }}</span>
                                          <!-- 次级评论内容 xxx回复xxx：评论内容-->
                                          <p class="second-comment">
                                            <span v-if="sons.toId !== item.id" class="second-reply">
                                              <span v-if="sons.anonymity" class="to_reply">{{ sons.anonymityName + '(匿名)' }}</span>
                                              <span v-else class="to_reply">{{ toUserName(sons.uid) }}</span>
                                              回复
                                              <!-- <span v-if="item.sons.filter(arr => arr.id === sons.to_id).length > 0" class="to_reply">匿名用户</span> -->
                                              <span v-if="isToAnonymity(item, sons.toId)" class="to_reply">{{ isToAnonymity(item, sons.toId) + '(匿名)' }}</span>
                                              <span v-else class="to_reply">{{ toUserName(sons.toUid) }}</span>：
                                            </span>
                                            {{ sons.content }}
                                          </p>
                                        </div>
                                        <!-- 次级评论评论点赞 -->
                                        <div
                                          class="second-right"
                                          @mouseleave="delete_leave(sons)"
                                          @mouseover="delete_after(sons)"
                                        >
                                          <el-button-group style="margin-top: 20px;">
                                            <el-button v-if="isAuthor(sons.uid)" type="danger" icon="el-icon-delete" @click="comment_delete(sons, '子级')" />
                                            <el-button v-else type="danger" icon="el-icon-delete" disabled />
                                            <el-button v-if="isAuthor(sons.uid)" type="success" icon="el-icon-edit" @click="comment_edit(sons, '子级')" />
                                            <el-button v-else type="success" icon="el-icon-edit" disabled />
                                            <el-button type="primary" icon="el-icon-chat-square" @click="comment_input(sons)" />
                                          </el-button-group>
                                        </div>
                                      </div>
                                    </div>
                                    <!-- 回复次级评论 -->
                                    <el-collapse-transition>
                                      <div v-if="sons.replyDisplay">
                                        <el-input
                                          v-model="childComments"
                                          style="left: 18px; padding-bottom: 10px; padding-right: 32px;"
                                          type="text"
                                          placeholder="请输入回复内容 . . ."
                                          @keyup.enter="reply_submit(sons,'子级',index,sons_index)"
                                          @blur="lose(sons)"
                                        >
                                          <el-checkbox-group slot="prepend" v-model="childCommentsCheckbox">
                                            <el-checkbox label="匿名回复" />
                                          </el-checkbox-group>
                                          <el-button slot="append" @click="reply_submit(sons,'子级',index,sons_index)">发表回复</el-button>
                                        </el-input>
                                      </div>
                                    </el-collapse-transition>
                                  </div>
                                  <el-divider />
                                </div>
                              </el-collapse-transition>
                            </ul>
                          </div>
                        </div>
                      </el-card>
                    </el-timeline-item>
                    <el-timeline-item>
                      <div class="head" style="height: auto;">
                        <div>
                          <el-input
                            ref="input"
                            v-model="firstComments"
                            type="text"
                            placeholder="请输入讨论内容 . . ."
                            style="width: 94%;"
                            @focus="obtain"
                            @blur="lose"
                            @keyup.enter="submit"
                          >
                            <el-checkbox-group slot="prepend" v-model="firstCommentChecklist">
                              <el-checkbox label="匿名讨论" />
                              <el-checkbox label="指定可见" />
                            </el-checkbox-group>
                            <el-button slot="append" @click="submit">发布讨论</el-button>
                          </el-input>
                        </div>
                        <el-collapse-transition>
                          <div v-if="firstCommentChecklist.includes('指定可见')">
                            <el-cascader
                              slot="append"
                              v-model="firstCommentSelect"
                              style="width: 94%;"
                              placeholder="勾选此项代表指定部分用户可见，默认为不勾选代表全部用户可见"
                              :show-all-levels="false"
                              filterable
                              :options="studentLists"
                              :props="props"
                              clearable
                            />
                          </div>
                        </el-collapse-transition>
                      </div>
                    </el-timeline-item>
                  </div>
                  <!-- </div> -->
                </el-timeline>
              </div>
              <el-empty v-if="comments.length === 0" description="暂无动态" />
            </div>
          </el-scrollbar>
          <el-backtop>
            <div
              style="height: 100%; width: 100%; background-color: #f2f5f6; box-shadow: 0 0 6px rgba(0,0,0, .12); text-align: center; line-height: 40px; color: #1989fa;"
            >👆</div>
          </el-backtop>
        </div>
      </transition>
    </el-main>
  </el-container>

</template>

<script>
// import { mapGetters } from 'vuex'
import { getTeacherList } from '@/api/user'
import { getChatRoom, saveChatRoom, deleteChatRoom, updateChatRoom } from '@/api/chatRoom'
import { getChatRoomMenu, getChatType, saveChatRoomMenu, saveChatType } from '@/api/chatRoomMenu'

const baiJiaXing = ['赵', '钱', '孙', '李', '周', '吴', '郑', '王', '冯', '陈', '楮', '卫', '蒋', '沈', '韩', '杨', '朱', '秦', '尤', '许', '何', '吕', '施', '张', '孔', '曹', '严', '华', '金', '魏', '陶', '姜', '戚', '谢', '邹', '喻', '柏', '水', '窦', '章', '云', '苏', '潘', '葛', '奚', '范', '彭', '郎', '鲁', '韦', '昌', '马', '苗', '凤', '花', '方', '俞', '任', '袁', '柳', '酆', '鲍', '史', '唐', '费', '廉', '岑', '薛', '雷', '贺', '倪', '汤', '滕', '殷', '罗', '毕', '郝', '邬', '安', '常', '乐', '于', '时', '傅', '皮', '卞', '齐', '康', '伍', '余', '元', '卜', '顾', '孟', '平', '黄', '和', '穆', '萧', '尹', '姚', '邵', '湛', '汪', '祁', '毛', '禹', '狄', '米', '贝', '明', '臧', '计', '伏', '成', '戴', '谈', '宋', '茅', '庞', '熊', '纪', '舒', '屈', '项', '祝', '董', '梁', '杜', '阮', '蓝', '闽', '席', '季', '麻', '强', '贾', '路', '娄', '危', '江', '童', '颜', '郭', '梅', '盛', '林', '刁', '锺', '徐', '丘', '骆', '高', '夏', '蔡', '田', '樊', '胡', '凌', '霍', '虞', '万', '支', '柯', '昝', '管', '卢', '莫', '经', '房', '裘', '缪', '干', '解', '应', '宗', '丁', '宣', '贲', '邓', '郁', '单', '杭', '洪', '包', '诸', '左', '石', '崔', '吉', '钮', '龚', '程', '嵇', '邢', '滑', '裴', '陆', '荣', '翁', '荀', '羊', '於', '惠', '甄', '麹', '家', '封', '芮', '羿', '储', '靳', '汲', '邴', '糜', '松', '井', '段', '富', '巫', '乌', '焦', '巴', '弓', '牧', '隗', '山', '谷', '车', '侯', '宓', '蓬', '全', '郗', '班', '仰', '秋', '仲', '伊', '宫', '宁', '仇', '栾', '暴', '甘', '斜', '厉', '戎', '祖', '武', '符', '刘', '景', '詹', '束', '龙', '叶', '幸', '司', '韶', '郜', '黎', '蓟', '薄', '印', '宿', '白', '怀', '蒲', '邰', '从', '鄂', '索', '咸', '籍', '赖', '卓', '蔺', '屠', '蒙', '池', '乔', '阴', '郁', '胥', '能', '苍', '双', '闻', '莘', '党', '翟', '谭', '贡', '劳', '逄', '姬', '申', '扶', '堵', '冉', '宰', '郦', '雍', '郤', '璩', '桑', '桂', '濮', '牛', '寿', '通', '边', '扈', '燕', '冀', '郏', '浦', '尚', '农', '温', '别', '庄', '晏', '柴', '瞿', '阎', '充', '慕', '连', '茹', '习', '宦', '艾', '鱼', '容', '向', '古', '易', '慎', '戈', '廖', '庾', '终', '暨', '居', '衡', '步', '都', '耿', '满', '弘', '匡', '国', '文', '寇', '广', '禄', '阙', '东', '欧', '殳', '沃', '利', '蔚', '越', '夔', '隆', '师', '巩', '厍', '聂', '晁', '勾', '敖', '融', '冷', '訾', '辛', '阚', '那', '简', '饶', '空', '曾', '毋', '沙', '乜', '养', '鞠', '须', '丰', '巢', '关', '蒯', '相', '查', '后', '荆', '红', '游', '竺', '权', '逑', '盖', '益', '桓', '公']
const tianGan = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
const diZhi = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']

export default {
  name: 'ChatRoom',
  data() {
    return {
      props: { multiple: true, children: 'student' },
      currentPage: 1,
      current: new Date(), // 时间
      createChatFlag: false,
      editCommentFlag: false,
      chatTypeList: [],
      chatRoomMenuForm: {
        title: '',
        type: '',
        checkbox: false
      },
      editCommentForm: {
        id: '',
        uid: '',
        tid: '',
        date: '',
        content: '',
        anonymity: false,
        visibleFlag: false,
        visibleSelect: [],
        visibleMap: []
      },
      chatRoomMenuFormRules: {
        title: [
          { required: true, message: '话题不能为空', trigger: 'blur' }
        ],
        type: [
          { required: true, message: '类型不能为空', trigger: 'blur' }
        ]
      },
      selectedId: 0,
      replyId: 0,
      commentNumber: 0,
      commentNumberLoading: false,
      chatRoomShow: true,
      cardLoading: true,
      userList: [],
      teacherLists: [],
      studentLists: [],
      firstComments: '',
      firstCommentChecklist: [],
      childCommentsCheckbox: false,
      firstCommentSelect: [],
      anonymityAvatar: 'https://cdn.zhuanzhi.ai/images/wx/597d75ceefcffc4ace75fc81c665424d',
      comments: [],
      menu: [],
      childComments: '',
      typeFlag: false
    }
  },
  computed: {
    filteredComments() {
      return this.comments.filter(item => this.isSeen(item))
    }
  },
  watch: {
    firstCommentChecklist(newValue, oldValue) {
      if (oldValue.includes('指定可见') && !newValue.includes('指定可见')) {
        this.firstCommentSelect = []
      }
    }
  },
  created() {
    this.getUserLists()
    this.initComments()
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
      // console.log(this.$route.query.indexData)
      const conditionData = {
      }
      getChatType(conditionData).then((response) => {
        this.chatTypeList = response.data
        // console.log(this.chatTypeList)
      })
      getChatRoom(conditionData).then((response) => {
        // console.log('response', response)
        // console.log(response.data)
        this.comments = response.data
      })
      getChatRoomMenu(conditionData).then((response) => {
        // console.log('response', response)
        // console.log(response.data)
        // console.log(response.data)
        this.menu = response.data
      })
      if (this.$route.query.indexData) {
        this.selectedId = parseInt(this.$route.query.indexData)
        this.getCommentsByTid(this.selectedId)
      }
    },
    addComments() {
      var newComments = []
      if (this.$store.getters.roles.includes('admin')) {
        return
      } else {
        for (let i = 0; i < this.comments.length; i++) {
          if (this.comments[i].uid === this.$store.getters.id || this.comments[i].visibleList.includes(this.$store.getters.id) || this.comments[i].visibleList === null || this.comments[i].visibleList.length === 0) {
            newComments.push(this.comments[i])
          }
        }
        this.comments = newComments
      }
    },
    obtain() {

    },
    // 评价框 失焦
    lose(m) {
      // m.display = false
      // this.firstComments = ''
      // this.childComments = ''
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
          this.studentLists[this.teacherLists.length].student.push({ value: this.teacherLists[i].id, label: this.teacherLists[i].name })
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
    // 发表评论
    submit() {
      const conditionMenuData = {
      }
      getChatRoomMenu(conditionMenuData).then((response) => {
        this.menu = response.data
        if (this.menu.findIndex(item => item.id === this.selectedId) === -1) {
          this.$message({
            message: '未选定话题或原话题已删除，此讨论发布失败！请点击左侧指定话题。',
            type: 'danger'
          })
        } else {
          // console(this.getCommentsByTid(this.selectedId))
          var selectList = this.firstCommentSelect.map(item => {
            if (Array.isArray(item)) {
              return item[item.length - 1]
            }
            return item
          })
          this.current = new Date() // 获取当前时间年月日', '时分秒
          const conditionData = {
            'uid': this.$store.getters.id,
            'tid': this.selectedId,
            'date': this.getMyTime(this.current),
            'content': this.firstComments,
            // 'state': 0,
            'anonymity': this.firstCommentChecklist.includes('匿名讨论') ? 1 : 0,
            'anonymityName': this.getAnonymityName(),
            'visibleString': selectList.length ? selectList.toString() : 'all'
          }
          saveChatRoom(conditionData).then((response) => {
          })
          this.getCommentsByTid(this.selectedId)
          this.firstComments = ''
        }
      })
    },
    // 评价展示
    comment_input(m) {
      this.editCommentFlag = false
      // console.log(this.comments)
      for (let i = 0; i < this.comments.length; i++) {
        if (this.comments[i] !== m) {
          this.comments[i].replyDisplay = false
        }
        for (let j = 0; j < this.comments[i].sons.length; j++) {
          if (this.comments[i].sons[j] !== m) {
            this.comments[i].sons[j].replyDisplay = false
          }
        }
      }
      m.replyDisplay = !m.replyDisplay
    },
    comment_edit(m) {
      this.editCommentForm = {
        'id': m.id,
        'uid': m.uid,
        'tid': m.tid,
        'date': m.date,
        'content': m.content,
        'anonymity': m.anonymity,
        'anonymityName': m.anonymityName,
        'visibleFlag': m.visibleString !== 'all',
        'visibleSelect': m.visibleList,
        'visibleMap': m.visibleList.map(id => this.teacherLists.find(item => item.id === id) ? [this.teacherLists.length, id] : [this.teacherLists.findIndex(item => item.id === this.$store.getters.users.find(item => item.id === id).supervisor), this.$store.getters.users.find(item => item.id === id).roleId === 3 ? 2 : this.$store.getters.users.find(item => item.id === id).roleId === 4 ? 1 : 2, id])
      }
      this.editCommentFlag = true
    },
    comment_show(m) {
      m.listShow = !m.listShow
    },
    comment_like() {
      // console.log(this.comments)
    },
    openDialogForm() {
      this.createChatFlag = true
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
    edit() {
      this.editCommentForm.visibleSelect = this.editCommentForm.visibleMap.map(item => {
        if (Array.isArray(item)) {
          return item[item.length - 1]
        }
        return item
      })
      this.current = new Date() // 获取当前时间年月日', '时分秒
      const conditionData = {
        'id': this.editCommentForm.id,
        'uid': this.editCommentForm.uid,
        'tid': this.editCommentForm.tid,
        'date': this.editCommentForm.date,
        'content': this.editCommentForm.content,
        // 'state': 0,
        'anonymity': this.editCommentForm.anonymity ? 1 : 0,
        'anonymityName': this.editCommentForm.anonymityName,
        'visibleString': this.editCommentForm.visibleMap.length ? this.editCommentForm.visibleSelect.toString() : 'all'
      }
      updateChatRoom(conditionData).then((response) => {
      })
      const sons = this.comments.find(item => item.id === this.editCommentForm.id).sons
      for (let i = 0; i < sons.length; i++) {
        const conditionSonsData = {
          'id': sons[i].id,
          'tid': this.editCommentForm.tid
        }
        updateChatRoom(conditionSonsData).then((response) => {
        })
      }
      this.editCommentFlag = false
      this.getCommentsByTid(this.selectedId)
      // this.firstComments = ''
    },
    comment_delete(data, n) {
      this.$confirm('此操作将删除此回复，该操作无法撤销，是否继续？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        const ids = []
        if (n === '父级') {
          for (let i = 0; i < data.sons.length; i++) {
            ids.push(data.sons[i].id)
          }
          ids.push(data.id)
        } else {
          ids.push(data.id)
        }
        deleteChatRoom(ids).then((response) => {
          this.getCommentsByTid(this.selectedId)
        })
      }).catch(() => {
      })
      // console.log(121)
      // // 当前评论的用户id和当前登录的用户id相同时则可删除该条评论
      // // this.$set(this.comments[i].sons[j], "delete", false);
      // console.log(m)
      // console.log(n) // 父级 或者 子级
    },
    delete_leave(m) {
      // m.delete = false
    },
    delete_after(m) {
      // console.log(m);
      // m.delete = true
    },
    reply_submit(m, n) {
      // var index
      // if (n === '父级') {
      //   index = t
      // } else if (n === '子级') {
      //   index = t + 1
      // }
      console.log(m)
      const conditionMenuData = {
      }
      getChatRoomMenu(conditionMenuData).then((response) => {
        this.menu = response.data
        if (this.menu.findIndex(item => item.id === this.selectedId) === -1) {
          this.$message({
            message: '未选定话题或原话题已删除，此评论/回复发布失败！请点击左侧指定话题。',
            type: 'danger'
          })
        } else {
          const conditionChatData = {
          }
          // this.comments = []
          var flag = false
          getChatRoom(conditionChatData).then((response) => {
            if (response.data.findIndex(item => item.id === m.id) === -1) {
              for (let i = 0; i < response.data.length; i++) {
                if (response.data[i].sons.findIndex(item_son => item_son.id === m.id) !== -1) {
                  const conditionData = {
                    'uid': this.$store.getters.id,
                    'tid': m.tid,
                    'date': this.getMyTime(this.current),
                    // 'toId': n === '父级' ? m.id : m.toId,
                    'toId': m.id,
                    'toUid': m.uid,
                    'content': this.childComments,
                    'anonymity': this.childCommentsCheckbox ? 1 : 0,
                    'anonymityName': this.getAnonymityName(),
                    'visibleString': 'all'
                  }
                  saveChatRoom(conditionData).then((response) => {
                  })
                  this.replyId = m.id
                  this.getCommentsByTid(this.selectedId)
                  this.firstComments = ''
                  this.childComments = ''
                  m.replyDisplay = false
                  flag = false
                  break
                }
                flag = true
              }
              if (flag) {
                this.$message({
                  message: '找不到原讨论或原讨论已删除，此评论/回复发布失败！请点击左侧指定话题并重试。',
                  type: 'danger'
                })
              }
            } else {
              this.current = new Date()
              const conditionData = {
                'uid': this.$store.getters.id,
                'tid': m.tid,
                'date': this.getMyTime(this.current),
                // 'toId': n === '父级' ? m.id : m.toId,
                'toId': m.id,
                'toUid': m.uid,
                'content': this.childComments,
                'anonymity': this.childCommentsCheckbox ? 1 : 0,
                'anonymityName': this.getAnonymityName(),
                'visibleString': 'all'
              }
              saveChatRoom(conditionData).then((response) => {
              })
              this.replyId = m.id
              this.getCommentsByTid(this.selectedId)
              this.firstComments = ''
              this.childComments = ''
              m.replyDisplay = false
            }
          })
        }
      })
    },
    isToAnonymity(father, sons_to_id) {
      const map_anonymity = new Map()
      const map_anonymityName = new Map()
      map_anonymity.set(father.id, father.anonymity)
      map_anonymityName.set(father.id, father.anonymityName)
      father.sons.forEach(son => {
        const obj = father.sons.find(item => item.id === son.toId)
        if (obj) {
          map_anonymity.set(obj.id, obj.anonymity)
          map_anonymityName.set(obj.id, obj.anonymityName)
        }
      })
      return map_anonymity.get(sons_to_id) ? map_anonymityName.get(sons_to_id) : false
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
    isSeen(item) {
      if (this.$store.getters.roles.includes('admin')) {
        return true
      } else if (item.uid === this.$store.getters.id) {
        return true
      } else if (item.visibleList.length === 0) {
        return true
      } else if (item.visibleList.includes(this.$store.getters.id)) {
        return true
      } else {
        return false
      }
    },
    getAnonymityName() {
      var anonymityName = baiJiaXing[Math.floor((Math.random() * baiJiaXing.length))] + tianGan[Math.floor((Math.random() * tianGan.length))] + diZhi[Math.floor((Math.random() * diZhi.length))]
      return anonymityName
    },
    getCommentsByTid(id) {
      this.selectedId = id
      this.$router.push({ path: '/chatRoom/public', query: { indexData: id }})
      this.commentNumber = 0
      this.commentNumberLoading = true
      this.chatRoomShow = false
      const conditionData = {
        'tid': id === 0 ? null : id
      }
      const conditionMenuData = {
      }
      setTimeout(() => {
        this.comments = []
        getChatRoomMenu(conditionMenuData).then((response) => {
          this.menu = response.data
        })
        getChatRoom(conditionData).then((response) => {
          this.comments = response.data
          for (let i = 0; i < this.comments.length; i++) {
            this.comments[i].listShow = true
            if (this.comments[i].tid === this.selectedId) {
              this.commentNumber++
            }
            if (this.comments[i].id === this.replyId) {
              this.comments[i].listShow = true
            }
            for (let j = 0; j < this.comments[i].sons.length; j++) {
              if (this.comments[i].sons[j].tid === this.selectedId) {
                this.commentNumber++
              }
              if (this.comments[i].sons[j].id === this.replyId) {
                this.comments[i].listShow = true
              }
            }
          }
          setTimeout(() => {
            this.commentNumberLoading = false
            this.chatRoomShow = true
            this.replyId = 0
          }, 100)
        })
      }, 200)
    },
    tableRowClassName({ row, rowIndex }) {
      if (row.id === this.selectedId) {
        return 'chatroom-success-row'
      } else {
        return ''
      }
    },
    jump() {
      this.$router.push({
        path: '/chatRoom/menu',
        query: {
        }
      })
    }
  }
}
</script>

<style>
@import "../../assets/chatRoom_css/chatRoom.css";
  .el-table .chatroom-success-row {
    background: #d2edf77e;
  }
  .el-table__body-wrapper::-webkit-scrollbar {
    width: 0px;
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
</style>

<style scoped>
  .el-card:hover {
    /* cursor:pointer; */
    box-shadow: 0 1px 10px rgba(0, 0, 0, .4);
    border-color: #ccc;
    transition: all .2s ease-in-out;
  }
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
  .el-table-filter {
    max-height: 540px;
    overflow-y: auto;
  }
</style>
