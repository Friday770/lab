<template>
  <div id="training">
    <!--    <el-button @click="deleteFiles()">测试</el-button>-->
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
    <!-- 上传进度条 -->
    <el-dialog
      title="上传进度"
      :visible.sync="uploadProgressDialogVisible"
    >
      <el-alert
        v-if="uploadProgress < 100"
        show-icon
        title="正在上传中，请耐心等待..."
        type="info"
      />
      <el-progress v-if="uploadProgress < 100" :percentage="uploadProgress" color="#409eff" />
      <el-alert
        v-if="uploadProgress === 100"
        show-icon
        title="上传完成，正在处理文件，请勿关闭此窗口..."
        type="success"
      />
      <el-progress v-if="uploadProgress === 100" :percentage="uploadProgress" color="#9ACD32" />
    </el-dialog>
    <!-- 上传文件对话框 -->
    <el-dialog title="版本提交" :visible.sync="uploadVisible" append-to-body width="500px" center>
      <span>
        <el-divider v-if="roles.includes('doctor') || roles.includes('master') || roles.includes('admin')"><i class="el-icon-warning" />版本信息</el-divider>
        <el-divider v-if="roles.includes('teacher')"><i class="el-icon-warning" />评阅信息</el-divider>
        <el-form v-if="roles.includes('doctor') || roles.includes('master') || roles.includes('admin')" label-width="40px">
          <el-form-item el-form-item label="备注">
            <el-input
              v-model="version_note"
              type="textarea"
              :rows="6"
              placeholder="请输入内容"
            />
          </el-form-item>
        </el-form>
        <el-form v-if="roles.includes('teacher')" label-width="40px">
          <el-form-item el-form-item label="评阅">
            <el-input
              v-model="version_note"
              type="textarea"
              :rows="6"
              placeholder="请输入内容"
            />
          </el-form-item>
        </el-form>
        <el-divider v-if="roles.includes('teacher')"><i class="el-icon-warning" />附件上传(可选项)</el-divider>
        <el-upload
          id="upload-v"
          ref="upload"
          class="upload"
          action="none"
          :limit="1"
          :auto-upload="false"
          :on-change="checkType"
          :on-remove="handleRemove"
          :on-exceed="exceed"
          :file-list="fileList"
          accept=".pdf, .zip, .rar, .7z"
          drag
        >
          <i class="el-icon-upload" />
          <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
          <div slot="tip" class="el-upload__tip">请上传.pdf文件或.zip .rar .7z压缩格式文件,且不超过100MB</div>
        </el-upload>
        <el-divider><i class="el-icon-message" />邮件提醒
          <el-switch
            v-model="mailSend"
            active-color="#13ce66"
            inactive-color="#ff4949"
          />
        </el-divider>
        <el-collapse-transition>
          <div v-if="mailSend === true && $store.getters.id === selectedTrain.uid">
            <span style="color: red;font-weight: bold">如果您激活了该功能，请至少选择一位老师：</span>
            <el-checkbox-group
              v-model="mailSendTo"
              style="margin-top: 20px"
            >
              <el-checkbox v-for="(item, index) in teacherLists?teacherLists:[]" :key="index" style="margin-right: 30px" :label="item" :value="item">{{ item.username + item.name }}</el-checkbox>
            </el-checkbox-group>
          </div>
          <div v-if="mailSend === true && $store.getters.id !== selectedTrain.uid">
            <span style="color: red;font-weight: bold;text-align: center">如果您激活了该功能，您将会给该学生发送一封已评阅提醒邮件</span>
          </div>
        </el-collapse-transition>
      </span>
      <span slot="footer" class="dialog-footer">
        <el-button @click="uploadVisible = false">取消上传</el-button>
        <el-button type="primary" @click="uploadFunction()">确定上传</el-button>
      </span>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog id="detailDialog" width="800px" title="培养环节历史记录" :visible.sync="detailVisible" append--body>
      <el-timeline v-model="selectedTrainDocument">
        <el-alert v-if="selectedTrainDocument.length === 0" title="暂未提交任何版本" type="warning" center :closable="false" effect="dark" show-icon />
        <el-timeline-item v-for="(file, index) in selectedTrainDocument" :key="index" :timestamp="file.uploadTime" placement="top" color="rgb(72, 147, 255)" size="large">
          <el-card>
            <h4 align="center">{{ file.note }}</h4>
            <p align="center">
              <!-- <el-tag v-if="file.webFilesId === null" effect="dark" type="danger" style="margin-left:5px">此条无附件</el-tag> -->
              <el-alert v-if="file.webFilesId === null" title="此条无附件" type="info" effect="dark" center show-icon style="width:200px" :closable="false" />
              <el-alert v-if="file.webFilesId===selectedTrain.last" title="此条为最终版本" type="success" effect="dark" center show-icon style="width:200px" :closable="false" />
              <el-tag v-if="uidToUser[file.uid].roleszh.includes('教师')" effect="dark" type="success">{{ uidToUser[file.uid].roleszh.join(',') }} </el-tag>
              <el-tag v-if="uidToUser[file.uid].roleszh.includes('管理员') || uidToUser[file.uid].roleszh.includes('硕士研究生')||uidToUser[file.uid].roleszh.includes('博士研究生')||uidToUser[file.uid].roleszh.includes('硕士毕业生')||uidToUser[file.uid].roleszh.includes('博士毕业生')" effect="dark" type="primary">{{ uidToUser[file.uid].roleszh.join(',') }} </el-tag>
              <el-tag v-if="uidToUser[file.uid].roleszh.includes('教师')" type="success" effect="plain"> {{ uidToUser[file.uid].name }} </el-tag>
              <el-tag v-if="uidToUser[file.uid].roleszh.includes('管理员') || uidToUser[file.uid].roleszh.includes('硕士研究生')||uidToUser[file.uid].roleszh.includes('博士研究生')||uidToUser[file.uid].roleszh.includes('硕士毕业生')||uidToUser[file.uid].roleszh.includes('博士毕业生')" type="primary" effect="plain"> {{ uidToUser[file.uid].name }} </el-tag>
              提交于<u> {{ file.uploadTime }}</u>
              <!-- <el-button type="primary" class="el-icon-edit" style="margin-left:15px" circle :style="{ display: activeName=='third'?'none':'' }" disabled /> -->
              <el-button v-if="file.webFilesId!=null" type="success" class="el-icon-view" style="margin-left:5px" circle @click="handleView(file)" />
              <el-dialog :fullscreen="true" :visible.sync="trainViewDialogVisible" append-to-body>
                <PDFViewer :url="trainPDFUrl" />
              </el-dialog>
              <el-button v-if="file.webFilesId!=null" type="warning" class="el-icon-download" style="margin-left:5px" circle @click="handleDownload(file)" />
              <el-button type="danger" class="el-icon-delete" style="margin-left:5px" circle :style="{ display: activeName=='third'?'none':'' }" @click="handleDelete(file, selectedTrainDocument)" />
              <el-button v-if="activeName==='third' && selectedTrain.isPublic===1 && selectedTrain.last===-1 && selectedTrainDocument.length>0" type="danger" class="el-icon-delete" circle @click="handleDelete(file, selectedTrainDocument)" />
            </p>
          </el-card>
        </el-timeline-item>
      </el-timeline>
      <el-button v-if="selectedTrainDocument.length > 3" class="el-icon-caret-top" @click="returnTop()">返回顶部</el-button>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" :style="{ display: activeName=='third'?'none':'' }" @click="uploadVisible = true">版本上传</el-button>
        <el-button v-if="activeName==='third' && selectedTrain.isPublic===1 && selectedTrain.last===-1 && selectedTrainDocument.length>0" type="primary" @click="uploadVisible = true">版本上传</el-button>
        <el-button @click="detailVisible=false">取消</el-button>
      </div>
    </el-dialog>

    <!-- 学生首页 -->
    <div v-if="roles.includes('doctor') || roles.includes('master')" class="search">
      <el-card class="box-card-component" style="margin-left:8px;">
        <div style="position:relative;">
          <pan-thumb :image="userBlobUrl" class="panThumb" />
          <span class="welcomeSpan"> {{ name }}同学，欢迎您访问培养环节系统！您可以在此界面查看个人以及团队的各个培养环节！ </span>
        </div>
      </el-card>
      <!-- 个人培养环节 -->
      <div style="margin-top: 1%;margin-left: 1%">
        <el-tabs v-model="activeName" class="selfTrain">
          <el-tab-pane name="first" style="padding-left: 20px;padding-right: 20px;margin-top:10px">
            <span slot="label" style="font-size: 20px">个人培养环节<HelpHint content="能够查询到个人培养环节的相关信息" />
            </span>
            <!-- 新增培养环节 -->
            <el-button type="primary" style="font-size:18px;border:3px solid #adadad;margin-bottom:10px" @click="setTrainDialogVisible = true">新增培养环节</el-button>
            <el-tag v-for="tag in dynamicTags1" :key="tag" closable effect="plain" :disable-transitions="false" size="medium" @close="handleCloseTag(tag)">{{ tag }}</el-tag>
            <el-dialog title="新增培养环节" :visible.sync="setTrainDialogVisible" style="width: 1500px" :before-close="handleClose" append-to-body>
              <el-form ref="setTrainForm" :model="setTrainForm" :label-position="labelPosition" :rules="addRules">
                <el-form-item label="环节类型" class="form-add" prop="tid">
                  <el-select v-model="setTrainForm.tid" clearable filterable placeholder="请选择新增的类型">
                    <el-option v-for="item in allTypeName" :key="item.id" :label="item.namezh" :value="item.id" />
                  </el-select>
                </el-form-item>
                <el-form-item label="为自己设定“计划完成日期”" class="form-update" prop="time">
                  <el-date-picker
                    v-if="setTrainDialogVisible === true"
                    v-model="setTrainForm.time"
                    style="width: 100%"
                    type="date"
                    value-format="yyyy-MM-dd"
                    placeholder="选择日期"
                    clearable
                    :picker-options="pickerOptions"
                  />
                </el-form-item>
                <el-form-item label="标签" prop="tags">
                  <el-select v-model="setTrainForm.tags" multiple filterable allow-create placeholder="选择已有标签或创建新标签(支持多选)" style="width: 100%">
                    <el-option v-for="item in allTags" :key="item.id" :label="item.namezh" :value="item.namezh">
                      <span style="float: left">{{ item.namezh }}</span>
                      <span style="float: right; color: #8492a6; font-size: 13px">{{ item.name }}</span>
                    </el-option>
                  </el-select>
                </el-form-item>
                <el-form-item label="题目" prop="title">
                  <el-input v-model="setTrainForm.title" autocomplete="off" />
                </el-form-item>
                <el-form-item label="选择是否公开（未确定最终版本时）" prop="isPublic">
                  <el-switch
                    v-model="setTrainForm.isPublic"
                    active-text="公开"
                    inactive-text="不公开"
                  />
                </el-form-item>
              </el-form>
              <span slot="footer" class="dialog-footer">
                <el-button @click="setTrainDialogVisible = false">取消</el-button>
                <el-button @click="resetForm('setTrainForm')">重置</el-button>
                <el-button type="primary" @click="setTrain('setTrainForm')">确认</el-button>
              </span>
            </el-dialog>
            <!-- 个人培养环节table表单 -->
            <el-table
              v-if="activeName === 'first'"
              ref="trainTable"
              v-loading="tableLoading"
              :data="tableDataForStudent"
              style="width: 100%;font-size:15px;border:5px solid #d0d0d0;"
              :header-cell-style="{background:'#66b3ff','font-size':'15px','font-weight':'550',color:'white',height:'60px'}"
            >
              <el-table-column type="index" min-width="40px" />
              <el-table-column align="center" prop="typeName" label="培养环节类型" min-width="150px">
                <template slot-scope="scope">
                  <el-tag>{{ scope.row.typeName }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="title" label="题目" min-width="400px" />
              <el-table-column prop="tags" label="标签" align="center" min-width="150px">
                <template slot-scope="scope">
                  <div v-if="scope.row.tags">
                    <span v-for="tag in scope.row.tags" :key="tag">
                      <el-tag type="warning" effect="plain" size="mini">
                        {{ tag }}
                      </el-tag>
                    </span>
                  </div>
                </template>
              </el-table-column>
              <!-- <el-table-column align="center" prop="time" label="计划完成日期" min-width="150px" />-->
              <el-table-column align="center" prop="last" label="最终版本" min-width="150px">
                <template slot-scope="scope">
                  <el-button v-if="scope.row.last!==-1" type="primary" class="el-icon-view" style="margin-left:5px" circle @click="viewLast(scope.row.last)" />
                  <el-dialog :fullscreen="true" :visible.sync="trainViewDialogVisible" append-to-body>
                    <PDFViewer :url="trainPDFUrl" />
                  </el-dialog>
                  <el-button v-if="scope.row.last!==-1" type="primary" class="el-icon-download" style="margin-left:5px" circle @click="downloadLast(scope.row.last)" />
                  <el-button v-if="scope.row.last===-1" type="primary" disabled class="el-icon-view" style="margin-left:5px" circle />
                  <el-button v-if="scope.row.last===-1" type="primary" disabled class="el-icon-download" style="margin-left:5px" circle />
                </template>
              </el-table-column>
              <el-table-column align="center" label="操作" min-width="300px">
                <template slot-scope="scope">
                  <!-- 编辑按钮+功能 -->
                  <el-button-group>
                    <el-button type="primary" @click="editTrain(scope)">编辑</el-button>
                    <el-dialog title="培养环节信息编辑" :visible.sync="editVisible" style="width: 100%" :before-close="handleClose">
                      <el-form ref="updateForm" :model="updateForm" :rules="addRules">
                        <el-form-item label="题目" class="form-update" prop="title">
                          <el-input v-model="updateForm.title" autocomplete="off">{{ scope.row.title }}</el-input>
                        </el-form-item>
                        <el-form-item label="为自己设定“计划完成日期”" class="form-update" prop="time">
                          <el-date-picker
                            v-model="updateForm.time"
                            style="width: 100%"
                            type="date"
                            value-format="yyyy-MM-dd"
                            placeholder="选择日期"
                            clearable
                            :picker-options="pickerOptions"
                          />
                        </el-form-item>
                        <el-form-item label="标签" prop="tags">
                          <el-select v-model="updateForm.tags" multiple filterable allow-create style="width: 100%">
                            <el-option v-for="item in allTags" :key="item.id" :label="item.namezh" :value="item.namezh">
                              <span style="float: left">{{ item.namezh }}</span>
                              <span style="float: right; color: #8492a6; font-size: 13px">{{ item.name }}</span>
                            </el-option>
                          </el-select>
                        </el-form-item>
                        <el-form-item label="选择是否公开（未确定最终版本时）" prop="isPublic">
                          <el-switch
                            v-model="updateForm.isPublic"
                            active-text="公开"
                            inactive-text="不公开"
                          />
                        </el-form-item>
                        <el-form-item v-if="selectedTrainDocument.length !== 0" label="请确定最终版本">
                          <el-radio-group v-model="updateForm.last" style="width:100%">
                            <!-- <el-radio-group v-model="updateForm.last" style="display:flex;flex-flow:column nowrap;align-items:flex-start"> -->
                            <el-radio v-for="file in selectedTrainDocument" :key="file.webFilesId" :label="file.webFilesId" border style="margin-left:0" @click.native.prevent="clickitem(file.webFilesId)">
                              <template v-if="file.webFilesId != null">
                                {{ file.fileName.substring(0,file.fileName.length - 7) + "-" +file.uploadTime }}
                              </template>
                            </el-radio>
                          </el-radio-group>
                        </el-form-item>
                        <el-form-item v-if="selectedTrainDocument.length === 0" label="请确定最终版本">
                          <el-alert title="暂未提交任何版本" type="warning" center :closable="false" effect="dark" show-icon />
                        </el-form-item>
                      </el-form>
                      <div class="dialog-footer">
                        <el-button @click="editVisible=false">取消</el-button>
                        <el-button type="primary" @click="handleUpdate">保存</el-button>
                      </div>
                    </el-dialog>
                    <!-- 查看详情按钮 -->
                    <el-button type="success" @click="handleGetDetail(scope.row)">查看详情</el-button>
                    <!-- 删除按钮 -->
                    <el-button type="danger" class="el-icon-delete" @click="deleteTrain(scope.row)" />
                  </el-button-group>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <!-- 共用：团队培养环节 -->
          <el-tab-pane name="third" style="padding-left: 20px;padding-right: 20px;margin-top:10px">
            <span slot="label" style="font-size: 20px">团队培养环节<HelpHint content="可以查询到每一个人的培养环节" /></span>
            <!-- 00查询表单 -->
            <el-card>
              <div class="searchBox">
                <el-form id="searchForm" :inline="true" :model="selectTrainCondition">
                  <el-form-item label="姓名" prop="uid">
                    <el-select v-model="selectTrainCondition.uid" placeholder="请选择姓名" filterable clearable>
                      <el-option-group v-for="group in studentLists" :key="group.teacher.id" :label="group.teacher.username + group.teacher.name">
                        <el-option v-for="item in group.student" :key="item.id" :label="item.name" :value="item.id">
                          <span style="float: left">{{ item.name }}</span>
                          <span style="float: right; color: #8492a6; font-size: 13px">{{ item.roleszh.join(',') }}</span>
                        </el-option>
                      </el-option-group>
                    </el-select>
                  </el-form-item>
                  <el-form-item label="导师组" prop="supervisor">
                    <el-select v-model="selectTrainCondition.supervisor" multiple placeholder="请选择导师组" clearable>
                      <el-option v-for="(item, index) in teacherLists?teacherLists:[]" :key="index" :label="item.username + item.name" :value="item.id" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="培养环节类型" prop="tid">
                    <el-select v-model="selectTrainCondition.tid" multiple placeholder="请选择培养环节" clearable>
                      <el-option v-for="(item, index) in allTypeName?allTypeName:[]" :key="index" :label="item.namezh" :value="item.id" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="标签" prop="tagids">
                    <el-select v-model="selectTrainCondition.tagids" multiple placeholder="请选择标签" clearable>
                      <el-option v-for="(item, index) in allTags" :key="index" :label="item.namezh" :value="item.id">
                        <span style="float: left">{{ item.namezh }}</span>
                        <span style="float: right; color: #8492a6; font-size: 13px">{{ item.name }}</span>
                      </el-option>
                    </el-select>
                    <el-select v-model="selectTrainCondition.tlogic" style="width: 80px">
                      <el-option key="1" label="OR" value="1" />
                      <el-option key="2" label="AND" value="2" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="学生类型" prop="roleids">
                    <el-select v-model="selectTrainCondition.roleids" multiple placeholder="请选择学生类型" clearable>
                      <el-option v-for="(item, index) in allRoles.slice(2, 4).concat(allRoles.slice(5, 7))" :key="index" :label="item.namezh" :value="item.id" />
                    </el-select>
                  </el-form-item>
                  <el-button type="primary" icon="el-icon-search" @click="handleSelectButton">
                    查询
                  </el-button>
                </el-form>
              </div>
            </el-card>
            <!-- 00团队培养环节列表 -->
            <el-table
              v-if="activeName === 'third'"
              ref="trainTable"
              v-loading="tableLoading"
              :data="tableDataForTeam"
              style="width: 100%; font-size:15px;border:5px solid #d0d0d0;"
              :header-cell-style="{background:'#66b3ff','font-size':'15px','font-weight':'550',color:'white',height:'60px'}"
              @selection-change="handleSelectionChange"
              @filter-change="handleFilterChange"
            >
              <el-table-column type="index" min-width="40px" />
              <el-table-column align="center" prop="uid" label="学生姓名" min-width="100px">
                <template slot-scope="scope">
                  <span>{{ uidToName[scope.row.uid] }}</span>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="teacher" label="导师组" min-width="150px">
                <template slot-scope="scope">
                  <span>{{ toUserSupervisorName(scope.row.uid) }}</span>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="tid" label="环节类型" min-width="150px">
                <template slot-scope="scope">
                  <el-tag>{{ tidToTypeName(scope.row.tid) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="tags" label="标签" align="center" min-width="150px">
                <template slot-scope="scope">
                  <div v-if="scope.row.tags">
                    <span v-for="tag in scope.row.tags" :key="tag">
                      <el-tag type="warning" effect="plain" size="mini">
                        {{ tag }}
                      </el-tag>
                    </span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="roleid" label="学生类型" min-width="150px">
                <template slot-scope="scope">
                  <el-tag v-if="uidToUser[scope.row.uid].roleszh.includes('硕士研究生')" type="success" effect="plain">{{ uidToUser[scope.row.uid].roleszh.join(',') }}</el-tag>
                  <el-tag v-if="uidToUser[scope.row.uid].roleszh.includes('博士研究生')" type="danger" effect="plain">{{ uidToUser[scope.row.uid].roleszh.join(',') }}</el-tag>
                  <el-tag v-if="uidToUser[scope.row.uid].roleszh.includes('硕士毕业生')" type="success" effect="light">{{ uidToUser[scope.row.uid].roleszh.join(',') }}</el-tag>
                  <el-tag v-if="uidToUser[scope.row.uid].roleszh.includes('博士毕业生')" type="danger" effect="light">{{ uidToUser[scope.row.uid].roleszh.join(',') }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="title" label="题目" min-width="400px" />
              <!-- <el-table-column align="center" prop="time" label="计划完成日期" min-width="150px" />-->
              <el-table-column align="center" prop="last" label="最终版本" min-width="150px">
                <template slot-scope="scope">
                  <el-button v-if="scope.row.last!==-1 " type="primary" class="el-icon-view" style="margin-left:5px" circle @click="viewLast(scope.row.last)" />
                  <el-dialog :fullscreen="true" :visible.sync="trainViewDialogVisible" append-to-body>
                    <PDFViewer :url="trainPDFUrl" />
                  </el-dialog>
                  <el-button v-if="scope.row.last!==-1" type="primary" class="el-icon-download" style="margin-left:5px" circle @click="downloadLast(scope.row.last)" />
                  <!--                  <el-button v-if="scope.row.last===-1" type="primary" disabled class="el-icon-view" style="margin-left:5px" circle />-->
                  <!--                  <el-button v-if="scope.row.last===-1" type="primary" disabled class="el-icon-download" style="margin-left:5px" circle />-->
                  <span v-if="scope.row.last===-1 && scope.row.isPublic ===1" style="font-size: 16px; color: red">可以评阅</span>
                </template>
              </el-table-column>
              <el-table-column align="center" label="操作" min-width="100px">
                <template slot-scope="scope">
                  <!-- 00查看详情按钮 -->
                  <el-button type="text" @click="handleGetDetail(scope.row)">查看详情</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
        </el-tabs>
        <div>
          <MyPagination ref="childPagination" :top-current-page="currentPage" @selectByPage="smartSelect" />
        </div>
      </div>
    </div>

    <!-- 老师页面 -->
    <div v-if="roles.includes('teacher')" class="search">
      <el-card class="box-card-component" style="margin-left:8px;">
        <div style="position:relative;">
          <pan-thumb :image="avatar" class="panThumb" />
          <span class="welcomeSpan"> {{ name }}老师，欢迎您访问培养环节系统！您可以在此界面查看学生的各个培养环节并给出修改意见</span>
        </div>
      </el-card>
      <div style="margin-top: 1%;margin-left: 1%">
        <el-tabs v-model="activeName" class="selfTrain">
          <!-- 一.待批阅任务 -->
          <el-tab-pane name="first" style="padding-left: 20px;padding-right: 20px;margin-top:10px">
            <span slot="label" style="font-size: 20px">待批阅任务<HelpHint content="批阅未确定最终版本的同学" />
            </span>
            <!-- 01查询表单 -->
            <el-card>
              <div class="searchBox">
                <el-form id="searchForm" :inline="true" :model="selectTrainCondition">
                  <el-form-item label="姓名" prop="uid">
                    <el-select v-model="selectTrainCondition.uid" placeholder="请选择姓名" filterable clearable>
                      <el-option-group v-for="group in studentLists" :key="group.teacher.id" :label="group.teacher.username + group.teacher.name">
                        <el-option v-for="item in group.student" :key="item.id" :label="item.name" :value="item.id">
                          <span style="float: left">{{ item.name }}</span>
                          <span style="float: right; color: #8492a6; font-size: 13px">{{ item.roleszh.join(',') }}</span>
                        </el-option>
                      </el-option-group>
                    </el-select>
                  </el-form-item>
                  <el-form-item label="导师组" prop="supervisor">
                    <el-select v-model="selectTrainCondition.supervisor" multiple placeholder="请选择导师组" clearable>
                      <el-option v-for="(item, index) in teacherLists?teacherLists:[]" :key="index" :label="item.username + item.name" :value="item.id" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="培养环节类型" prop="tid">
                    <el-select v-model="selectTrainCondition.tid" multiple placeholder="请选择培养环节" clearable>
                      <el-option v-for="(item, index) in allTypeName?allTypeName:[]" :key="index" :label="item.namezh" :value="item.id" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="标签" prop="tagids">
                    <el-select v-model="selectTrainCondition.tagids" multiple placeholder="请选择标签" clearable>
                      <el-option v-for="(item, index) in allTags" :key="index" :label="item.namezh" :value="item.id">
                        <span style="float: left">{{ item.namezh }}</span>
                        <span style="float: right; color: #8492a6; font-size: 13px">{{ item.name }}</span>
                      </el-option>
                    </el-select>
                    <el-select v-model="selectTrainCondition.tlogic" style="width: 80px">
                      <el-option key="1" label="OR" value="1" />
                      <el-option key="2" label="AND" value="2" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="学生类型" prop="roleids">
                    <el-select v-model="selectTrainCondition.roleids" multiple placeholder="请选择学生类型" clearable>
                      <el-option v-for="(item, index) in allRoles.slice(2, 4).concat(allRoles.slice(5, 7))" :key="index" :label="item.namezh" :value="item.id" />
                    </el-select>
                  </el-form-item>
                  <el-button type="primary" icon="el-icon-search" @click="handleSelectButton">
                    查询
                  </el-button>
                </el-form>
              </div>
            </el-card>
            <!-- 01teacher培养环节列表 -->
            <el-table
              v-if="activeName === 'first'"
              ref="trainTable"
              v-loading="tableLoading"
              :data="tableData1ForTeacher"
              style="width: 100%;font-size:15px;border:5px solid #d0d0d0;"
              :header-cell-style="{background:'#66b3ff','font-size':'15px','font-weight':'550',color:'white',height:'60px'}"
              @selection-change="handleSelectionChange"
              @filter-change="handleFilterChange"
            >
              <el-table-column type="index" min-width="40px" />
              <el-table-column align="center" prop="uid" label="学生姓名" min-width="150px">
                <template slot-scope="scope">
                  <span>{{ uidToName[scope.row.uid] }}</span>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="teacher" label="导师组" min-width="150px">
                <template slot-scope="scope">
                  <span>{{ toUserSupervisorName(scope.row.uid) }}</span>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="tid" label="环节类型" min-width="150px">
                <template slot-scope="scope">
                  <el-tag>{{ tidToTypeName(scope.row.tid) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="tags" label="标签" align="center" min-width="150px">
                <template slot-scope="scope">
                  <div v-if="scope.row.tags">
                    <span v-for="tag in scope.row.tags" :key="tag">
                      <el-tag type="warning" effect="plain" size="mini">
                        {{ tag }}
                      </el-tag>
                    </span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="roleid" label="学生类型" min-width="150px">
                <template slot-scope="scope">
                  <el-tag v-if="uidToUser[scope.row.uid].roleszh.includes('硕士研究生')" type="success" effect="plain">{{ uidToUser[scope.row.uid].roleszh.join(',') }}</el-tag>
                  <el-tag v-if="uidToUser[scope.row.uid].roleszh.includes('博士研究生')" type="danger" effect="plain">{{ uidToUser[scope.row.uid].roleszh.join(',') }}</el-tag>
                  <el-tag v-if="uidToUser[scope.row.uid].roleszh.includes('硕士毕业生')" type="success" effect="light">{{ uidToUser[scope.row.uid].roleszh.join(',') }}</el-tag>
                  <el-tag v-if="uidToUser[scope.row.uid].roleszh.includes('博士毕业生')" type="danger" effect="light">{{ uidToUser[scope.row.uid].roleszh.join(',') }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="title" label="题目" min-width="400px" />
              <!-- <el-table-column align="center" prop="time" label="计划完成日期" min-width="150px" />-->
              <el-table-column align="center" label="操作" width="100px">
                <template slot-scope="scope">
                  <!-- 00查看详情按钮 -->
                  <el-button type="text" @click="handleGetDetail(scope.row)">查看详情</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <!-- 二.已批阅任务 -->
          <el-tab-pane name="second" style="padding-left: 20px;padding-right: 20px;margin-top:10px">
            <span slot="label" style="font-size: 20px">已批阅任务<HelpHint content="可以查询您批阅过的培养环节" /></span>
            <!-- 02查询表单 -->
            <el-card>
              <div class="searchBox">
                <el-form id="searchForm" :inline="true" :model="selectTrainCondition">
                  <el-form-item label="姓名" prop="uid">
                    <el-select v-model="selectTrainCondition.uid" placeholder="请选择姓名" filterable clearable>
                      <el-option-group v-for="group in studentLists" :key="group.teacher.id" :label="group.teacher.username + group.teacher.name">
                        <el-option v-for="item in group.student" :key="item.id" :label="item.name" :value="item.id">
                          <span style="float: left">{{ item.name }}</span>
                          <span style="float: right; color: #8492a6; font-size: 13px">{{ item.roleszh.join(',') }}</span>
                        </el-option>
                      </el-option-group>
                    </el-select>
                  </el-form-item>
                  <el-form-item label="导师组" prop="supervisor">
                    <el-select v-model="selectTrainCondition.supervisor" multiple placeholder="请选择导师组" clearable>
                      <el-option v-for="(item, index) in teacherLists?teacherLists:[]" :key="index" :label="item.username + item.name" :value="item.id" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="培养环节类型" prop="tid">
                    <el-select v-model="selectTrainCondition.tid" multiple placeholder="请选择培养环节" clearable>
                      <el-option v-for="(item, index) in allTypeName?allTypeName:[]" :key="index" :label="item.namezh" :value="item.id" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="标签" prop="tagids">
                    <el-select v-model="selectTrainCondition.tagids" multiple placeholder="请选择标签" clearable>
                      <el-option v-for="(item, index) in allTags" :key="index" :label="item.namezh" :value="item.id">
                        <span style="float: left">{{ item.namezh }}</span>
                        <span style="float: right; color: #8492a6; font-size: 13px">{{ item.name }}</span>
                      </el-option>
                    </el-select>
                    <el-select v-model="selectTrainCondition.tlogic" style="width: 80px">
                      <el-option key="1" label="OR" value="1" />
                      <el-option key="2" label="AND" value="2" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="学生类型" prop="roleids">
                    <el-select v-model="selectTrainCondition.roleids" multiple placeholder="请选择学生类型" clearable>
                      <el-option v-for="(item, index) in allRoles.slice(2, 4).concat(allRoles.slice(5, 7))" :key="index" :label="item.namezh" :value="item.id" />
                    </el-select>
                  </el-form-item>
                  <el-button type="primary" icon="el-icon-search" @click="handleSelectButton">
                    查询
                  </el-button>
                </el-form>
              </div>
            </el-card>
            <!-- 02teacher培养环节列表 -->
            <el-table
              v-if="activeName === 'second'"
              ref="trainTable"
              v-loading="tableLoading"
              :data="tableData2ForTeacher"
              style="width: 100%;font-size:15px;border:5px solid #d0d0d0;"
              :header-cell-style="{background:'#66b3ff','font-size':'15px','font-weight':'550',color:'white',height:'60px'}"
              @selection-change="handleSelectionChange"
              @filter-change="handleFilterChange"
            >
              <el-table-column type="index" min-width="40px" />
              <el-table-column align="center" prop="uid" label="学生姓名" min-width="150px">
                <template slot-scope="scope">
                  <span>{{ uidToName[scope.row.uid] }}</span>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="teacher" label="导师组" min-width="150px">
                <template slot-scope="scope">
                  <span>{{ toUserSupervisorName(scope.row.uid) }}</span>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="tid" label="环节类型" min-width="150px">
                <template slot-scope="scope">
                  <el-tag>{{ tidToTypeName(scope.row.tid) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="tags" label="标签" align="center" min-width="150px">
                <template slot-scope="scope">
                  <div v-if="scope.row.tags">
                    <span v-for="tag in scope.row.tags" :key="tag">
                      <el-tag type="warning" effect="plain" size="mini">
                        {{ tag }}
                      </el-tag>
                    </span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="roleid" label="学生类型" min-width="150px">
                <template slot-scope="scope">
                  <el-tag v-if="uidToUser[scope.row.uid].roleszh.includes('硕士研究生')" type="success" effect="plain">{{ uidToUser[scope.row.uid].roleszh.join(',') }}</el-tag>
                  <el-tag v-if="uidToUser[scope.row.uid].roleszh.includes('博士研究生')" type="danger" effect="plain">{{ uidToUser[scope.row.uid].roleszh.join(',') }}</el-tag>
                  <el-tag v-if="uidToUser[scope.row.uid].roleszh.includes('硕士毕业生')" type="success" effect="light">{{ uidToUser[scope.row.uid].roleszh.join(',') }}</el-tag>
                  <el-tag v-if="uidToUser[scope.row.uid].roleszh.includes('博士毕业生')" type="danger" effect="light">{{ uidToUser[scope.row.uid].roleszh.join(',') }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="title" label="题目" min-width="400px" />
              <!-- <el-table-column align="center" prop="time" label="计划完成日期" min-width="150px" />-->
              <el-table-column align="center" label="操作" width="100px">
                <template slot-scope="scope">
                  <!-- 00查看详情按钮 -->
                  <el-button type="text" @click="handleGetDetail(scope.row)">查看详情</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
          <!-- 共用：团队培养环节 -->
          <el-tab-pane name="third" style="padding-left: 20px;padding-right: 20px;margin-top:10px">
            <span slot="label" style="font-size: 20px">团队培养环节<HelpHint content="可以查询到每一个人的培养环节" /></span>
            <!-- 00查询表单 -->
            <el-card>
              <div class="searchBox">
                <el-form id="searchForm" :inline="true" :model="selectTrainCondition">
                  <el-form-item label="姓名" prop="uid">
                    <el-select v-model="selectTrainCondition.uid" placeholder="请选择姓名" filterable clearable>
                      <el-option-group v-for="group in studentLists" :key="group.teacher.id" :label="group.teacher.username + group.teacher.name">
                        <el-option v-for="item in group.student" :key="item.id" :label="item.name" :value="item.id">
                          <span style="float: left">{{ item.name }}</span>
                          <span style="float: right; color: #8492a6; font-size: 13px">{{ item.roleszh.join(',') }}</span>
                        </el-option>
                      </el-option-group>
                    </el-select>
                  </el-form-item>
                  <el-form-item label="导师组" prop="supervisor">
                    <el-select v-model="selectTrainCondition.supervisor" multiple placeholder="请选择导师组" clearable>
                      <el-option v-for="(item, index) in teacherLists?teacherLists:[]" :key="index" :label="item.username + item.name" :value="item.id" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="培养环节类型" prop="tid">
                    <el-select v-model="selectTrainCondition.tid" multiple placeholder="请选择培养环节" clearable>
                      <el-option v-for="(item, index) in allTypeName?allTypeName:[]" :key="index" :label="item.namezh" :value="item.id" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="标签" prop="tagids">
                    <el-select v-model="selectTrainCondition.tagids" multiple placeholder="请选择标签" clearable>
                      <el-option v-for="(item, index) in allTags" :key="index" :label="item.namezh" :value="item.id">
                        <span style="float: left">{{ item.namezh }}</span>
                        <span style="float: right; color: #8492a6; font-size: 13px">{{ item.name }}</span>
                      </el-option>
                    </el-select>
                    <el-select v-model="selectTrainCondition.tlogic" style="width: 80px">
                      <el-option key="1" label="OR" value="1" />
                      <el-option key="2" label="AND" value="2" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="学生类型" prop="roleids">
                    <el-select v-model="selectTrainCondition.roleids" multiple placeholder="请选择学生类型" clearable>
                      <el-option v-for="(item, index) in allRoles.slice(2, 4).concat(allRoles.slice(5, 7))" :key="index" :label="item.namezh" :value="item.id" />
                    </el-select>
                  </el-form-item>
                  <el-button type="primary" icon="el-icon-search" @click="handleSelectButton">
                    查询
                  </el-button>
                </el-form>
              </div>
            </el-card>
            <!-- 00团队培养环节列表 -->
            <el-table
              v-if="activeName === 'third'"
              ref="trainTable"
              v-loading="tableLoading"
              :data="tableDataForTeam"
              style="width: 100%;font-size:15px;border:5px solid #d0d0d0;"
              :header-cell-style="{background:'#66b3ff','font-size':'15px','font-weight':'550',color:'white',height:'60px'}"
              @selection-change="handleSelectionChange"
              @filter-change="handleFilterChange"
            >
              <el-table-column type="index" min-width="40px" />
              <el-table-column align="center" prop="uid" label="学生姓名" min-width="150px">
                <template slot-scope="scope">
                  <span>{{ uidToName[scope.row.uid] }}</span>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="teacher" label="导师组" min-width="150px">
                <template slot-scope="scope">
                  <span>{{ toUserSupervisorName(scope.row.uid) }}</span>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="tid" label="环节类型" min-width="150px">
                <template slot-scope="scope">
                  <el-tag>{{ tidToTypeName(scope.row.tid) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="tags" label="标签" align="center" min-width="150px">
                <template slot-scope="scope">
                  <div v-if="scope.row.tags">
                    <span v-for="tag in scope.row.tags" :key="tag">
                      <el-tag type="warning" effect="plain" size="mini">
                        {{ tag }}
                      </el-tag>
                    </span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="roleid" label="学生类型" min-width="150px">
                <template slot-scope="scope">
                  <el-tag v-if="uidToUser[scope.row.uid].roleszh.includes('硕士研究生')" type="success" effect="plain">{{ uidToUser[scope.row.uid].roleszh.join(',') }}</el-tag>
                  <el-tag v-if="uidToUser[scope.row.uid].roleszh.includes('博士研究生')" type="danger" effect="plain">{{ uidToUser[scope.row.uid].roleszh.join(',') }}</el-tag>
                  <el-tag v-if="uidToUser[scope.row.uid].roleszh.includes('硕士毕业生')" type="success" effect="light">{{ uidToUser[scope.row.uid].roleszh.join(',') }}</el-tag>
                  <el-tag v-if="uidToUser[scope.row.uid].roleszh.includes('博士毕业生')" type="danger" effect="light">{{ uidToUser[scope.row.uid].roleszh.join(',') }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="title" label="题目" min-width="400px" />
              <!-- <el-table-column align="center" prop="time" label="计划完成日期" min-width="150px" />-->
              <el-table-column align="center" prop="last" label="最终版本" min-width="150px">
                <template slot-scope="scope">
                  <el-button v-if="scope.row.last!==-1 " type="primary" class="el-icon-view" style="margin-left:5px" circle @click="viewLast(scope.row.last)" />
                  <el-dialog :fullscreen="true" :visible.sync="trainViewDialogVisible" append-to-body>
                    <PDFViewer :url="trainPDFUrl" />
                  </el-dialog>
                  <el-button v-if="scope.row.last!==-1" type="primary" class="el-icon-download" style="margin-left:5px" circle @click="downloadLast(scope.row.last)" />
                  <!--                  <el-button v-if="scope.row.last===-1" type="primary" disabled class="el-icon-view" style="margin-left:5px" circle />-->
                  <!--                  <el-button v-if="scope.row.last===-1" type="primary" disabled class="el-icon-download" style="margin-left:5px" circle />-->
                  <span v-if="scope.row.last===-1 && scope.row.isPublic ===1" style="font-size: 16px; color: red">可以评阅</span>
                </template>
              </el-table-column>
              <el-table-column align="center" label="操作" width="100px">
                <template slot-scope="scope">
                  <!-- 00查看详情按钮 -->
                  <el-button type="text" @click="handleGetDetail(scope.row)">查看详情</el-button>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>
        </el-tabs>
        <div>
          <MyPagination ref="childPagination" :top-current-page="currentPage" @selectByPage="smartSelect" />
        </div>
      </div>
    </div>

    <!-- 管理员页面 -->
    <div v-if="roles.includes('admin')" class="search">
      <!-- welcomeCard -->
      <el-card class="box-card-component" style="margin-left:8px;">
        <div style="position:relative;">
          <pan-thumb :image="avatar" class="panThumb" />
          <span class="welcomeSpan"> {{ name }}管理员，欢迎您访问培养环节系统！您可以在此界面操作团队的各个培养环节！ </span>
        </div>
      </el-card>
      <div style="margin-top: 1%;margin-left: 1%">
        <el-tabs v-model="activeName" class="selfTrain">
          <el-tab-pane name="zero" style="padding-left: 20px;padding-right: 20px;margin-top:10px">
            <span slot="label" style="font-size: 20px">管理培养环节<HelpHint content="能够管理所有人的培养环节" />
            </span>
            <!-- 管理员新增培养环节 -->
            <el-card>
              <div slot="header" class="clearfix">
                <span>查询培养环节</span>
                <el-button style="float: right; padding: 3px 0" type="text" @click="setTrainDialogVisible = true">新增培养环节</el-button>
              </div>
              <div class="searchBox">
                <el-form id="searchForm" :inline="true" :model="selectTrainCondition">
                  <el-form-item label="姓名" prop="uid">
                    <el-select v-model="selectTrainCondition.uid" placeholder="请选择姓名" filterable clearable>
                      <el-option-group v-for="group in studentListsForNowSupervisor" :key="group.teacher.id" :label="group.teacher.username + group.teacher.name">
                        <el-option v-for="item in group.student" :key="item.id" :label="item.name" :value="item.id">
                          <span style="float: left">{{ item.name }}</span>
                          <span style="float: right; color: #8492a6; font-size: 13px">{{ item.roleszh.join(',') }}</span>
                        </el-option>
                      </el-option-group>
                    </el-select>
                  </el-form-item>
                  <el-form-item label="培养环节类型" prop="tid">
                    <el-select v-model="selectTrainCondition.tid" multiple placeholder="请选择培养环节" clearable>
                      <el-option v-for="(item, index) in allTypeName?allTypeName:[]" :key="index" :label="item.namezh" :value="item.id" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="标签" prop="tagids">
                    <el-select v-model="selectTrainCondition.tagids" multiple placeholder="请选择标签" clearable>
                      <el-option v-for="(item, index) in allTags" :key="index" :label="item.namezh" :value="item.id">
                        <span style="float: left">{{ item.namezh }}</span>
                        <span style="float: right; color: #8492a6; font-size: 13px">{{ item.name }}</span>
                      </el-option>
                    </el-select>
                    <el-select v-model="selectTrainCondition.tlogic" style="width: 80px">
                      <el-option key="1" label="OR" value="1" />
                      <el-option key="2" label="AND" value="2" />
                    </el-select>
                  </el-form-item>
                  <el-form-item label="学生类型" prop="roleids">
                    <el-select v-model="selectTrainCondition.roleids" multiple placeholder="请选择学生类型" clearable>
                      <el-option v-for="(item, index) in allRoles.slice(2, 4).concat(allRoles.slice(5, 7))" :key="index" :label="item.namezh" :value="item.id" />
                    </el-select>
                  </el-form-item>
                  <el-button type="primary" icon="el-icon-search" @click="handleSelectButton">
                    查询
                  </el-button>
                </el-form>
              </div>
            </el-card>
            <el-dialog title="新增培养环节" :visible.sync="setTrainDialogVisible" style="width: 1500px" :before-close="handleClose" append-to-body>
              <el-form ref="setTrainForm" :model="setTrainForm" :label-position="labelPosition" :rules="addRules">
                <el-form-item label="姓名" prop="uid">
                  <el-select v-model="setTrainForm.uid" placeholder="请选择姓名" filterable clearable>
                    <el-option-group v-for="group in studentListsForNowSupervisor" :key="group.teacher.id" :label="group.teacher.username + group.teacher.name">
                      <el-option v-for="item in group.student" :key="item.id" :label="item.name" :value="item.id">
                        <span style="float: left">{{ item.name }}</span>
                        <span style="float: right; color: #8492a6; font-size: 13px">{{ item.roleszh.join(',') }}</span>
                      </el-option>
                    </el-option-group>
                  </el-select>
                </el-form-item>
                <el-form-item label="环节类型" class="form-add" prop="tid">
                  <el-select v-model="setTrainForm.tid" clearable filterable placeholder="请选择新增的类型">
                    <el-option v-for="item in allTypeName" :key="item.id" :label="item.namezh" :value="item.id" />
                  </el-select>
                </el-form-item>
                <el-form-item label="为自己设定“计划完成日期”" class="form-update" prop="time">
                  <el-date-picker
                    v-model="setTrainForm.time"
                    style="width: 100%"
                    type="date"
                    value-format="yyyy-MM-dd"
                    placeholder="选择日期"
                    clearable
                    :picker-options="pickerOptions"
                  />
                </el-form-item>
                <el-form-item label="标签" prop="tags">
                  <el-select v-model="setTrainForm.tags" multiple filterable allow-create placeholder="选择已有标签或创建新标签(支持多选)" style="width: 100%">
                    <el-option v-for="item in allTags" :key="item.id" :label="item.namezh" :value="item.namezh">
                      <span style="float: left">{{ item.namezh }}</span>
                      <span style="float: right; color: #8492a6; font-size: 13px">{{ item.name }}</span>
                    </el-option>
                  </el-select>
                </el-form-item>
                <el-form-item label="题目" prop="title">
                  <el-input v-model="setTrainForm.title" autocomplete="off" />
                </el-form-item>
                <el-form-item label="选择是否公开（未确定最终版本时）" prop="isPublic">
                  <el-switch
                    v-model="setTrainForm.isPublic"
                    active-text="公开"
                    inactive-text="不公开"
                  />
                </el-form-item>
              </el-form>
              <span slot="footer" class="dialog-footer">
                <el-button @click="setTrainDialogVisible = false">取消</el-button>
                <el-button @click="resetForm('setTrainForm')">重置</el-button>
                <el-button type="primary" @click="setTrain('setTrainForm')">确认</el-button>
              </span>
            </el-dialog>
            <!-- 00查询表单 -->
            <!-- <el-card>
            <div class="searchBox">
            <el-form :inline="true" :model="selectTrainCondition" id="searchForm">
              <el-form-item label="姓名" prop="uid">
                <el-select v-model="selectTrainCondition.uid" placeholder="请选择姓名" filterable clearable>
                  <el-option-group v-for="group in studentLists" :key="group.teacher.id" :label="group.teacher.username + group.teacher.name">
                    <el-option v-for="item in group.student" :key="item.id" :label="item.name" :value="item.id">
                      <span style="float: left">{{ item.name }}</span>
                      <span style="float: right; color: #8492a6; font-size: 13px">{{ item.roleszh }}</span>
                    </el-option>
                  </el-option-group>
                </el-select>
              </el-form-item>
              <el-form-item label="导师组" prop="supervisor">
                <el-select v-model="selectTrainCondition.supervisor" multiple placeholder="请选择导师组" clearable>
                  <el-option v-for="(item, index) in teacherLists?teacherLists:[]" :key="index" :label="item.username + item.name" :value="item.id" />
                </el-select>
              </el-form-item>
              <el-form-item label="培养环节类型" prop="tid">
                <el-select v-model="selectTrainCondition.tid" multiple placeholder="请选择培养环节" clearable>
                  <el-option v-for="(item, index) in allTypeName?allTypeName:[]" :key="index" :label="item.namezh" :value="item.id" />
                </el-select>
              </el-form-item>
              <el-form-item label="标签" prop="tagids">
                <el-select v-model="selectTrainCondition.tagids" multiple placeholder="请选择标签" clearable>
                  <el-option v-for="(item, index) in allTags" :key="index" :label="item.namezh" :value="item.id" >
                    <span style="float: left">{{ item.namezh }}</span>
                    <span style="float: right; color: #8492a6; font-size: 13px">{{ item.name }}</span>
                  </el-option>
                </el-select>
                <el-select v-model="selectTrainCondition.tlogic" style="width: 80px">
                  <el-option key="1" label="OR" value="1" />
                  <el-option key="2" label="AND" value="2" />
                </el-select>
              </el-form-item>
              <el-form-item label="学生类型" prop="roleids">
                <el-select v-model="selectTrainCondition.roleids" multiple placeholder="请选择学生类型" clearable>
                  <el-option v-for="(item, index) in allRoles.slice(2, 4).concat(allRoles.slice(5, 7))" :key="index" :label="item.namezh" :value="item.id" />
                </el-select>
              </el-form-item>
              <el-button type="primary" icon="el-icon-search" @click="handleSelectButton">
                查询
              </el-button>
            </el-form>
            </div>
            </el-card> -->
            <!-- 管理培养环节table表单 -->
            <el-table
              v-if="activeName === 'zero'"
              ref="trainTable"
              v-loading="tableLoading"
              :data="tableDataForStudent"
              style="width: 100%;font-size:15px;border:5px solid #d0d0d0;"
              :header-cell-style="{background:'#66b3ff','font-size':'15px','font-weight':'550',color:'white',height:'60px'}"
            >
              <el-table-column type="index" min-width="40px" />
              <el-table-column align="center" prop="uid" label="学生姓名" min-width="150px">
                <template slot-scope="scope">
                  <span>{{ uidToName[scope.row.uid] }}</span>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="teacher" label="导师组" min-width="150px">
                <template slot-scope="scope">
                  <span>{{ toUserSupervisorName(scope.row.uid) }}</span>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="tid" label="环节类型" min-width="150px">
                <template slot-scope="scope">
                  <el-tag>{{ tidToTypeName(scope.row.tid) }}</el-tag>
                </template>
              </el-table-column>
              <el-table-column prop="tags" label="标签" align="center" min-width="150px">
                <template slot-scope="scope">
                  <div v-if="scope.row.tags">
                    <span v-for="tag in scope.row.tags" :key="tag">
                      <el-tag type="warning" effect="plain" size="mini">
                        {{ tag }}
                      </el-tag>
                    </span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column align="center" prop="title" label="题目" min-width="400px" />
              <!-- <el-table-column align="center" prop="time" label="计划完成日期" min-width="150px" />-->
              <el-table-column align="center" prop="last" label="最终版本" min-width="150px">
                <template slot-scope="scope">
                  <el-button v-if="scope.row.last!==-1 " type="primary" class="el-icon-view" style="margin-left:5px" circle @click="viewLast(scope.row.last)" />
                  <el-dialog :fullscreen="true" :visible.sync="trainViewDialogVisible" append-to-body>
                    <PDFViewer :url="trainPDFUrl" />
                  </el-dialog>
                  <el-button v-if="scope.row.last!==-1" type="primary" class="el-icon-download" style="margin-left:5px" circle @click="downloadLast(scope.row.last)" />
                  <span v-if="scope.row.last===-1"> 未确定最终版本 </span>
                </template>
              </el-table-column>
              <el-table-column align="center" label="操作" width="300px">
                <template slot-scope="scope">
                  <!-- 编辑按钮+功能 -->
                  <el-button-group>
                    <el-button type="primary" @click="editTrain(scope)">编辑</el-button>
                    <el-dialog title="培养环节信息编辑" :visible.sync="editVisible" style="width: 100%" :before-close="handleClose">
                      <el-form ref="updateForm" :model="updateForm" :rules="addRules">
                        <el-form-item label="题目" class="form-update" prop="title">
                          <el-input v-model="updateForm.title" autocomplete="off">{{ scope.row.title }}</el-input>
                        </el-form-item>
                        <el-form-item label="为自己设定“计划完成日期”" class="form-update" prop="time">
                          <el-date-picker
                            v-model="updateForm.time"
                            style="width: 100%"
                            type="date"
                            value-format="yyyy-MM-dd"
                            placeholder="选择日期"
                            clearable
                            :picker-options="pickerOptions"
                          />
                        </el-form-item>
                        <el-form-item label="标签" prop="tags">
                          <el-select v-model="updateForm.tags" multiple filterable allow-create style="width: 100%">
                            <el-option v-for="item in allTags" :key="item.id" :label="item.namezh" :value="item.namezh">
                              <span style="float: left">{{ item.namezh }}</span>
                              <span style="float: right; color: #8492a6; font-size: 13px">{{ item.name }}</span>
                            </el-option>
                          </el-select>
                        </el-form-item>
                        <el-form-item label="选择是否公开（未确定最终版本时）" prop="isPublic">
                          <el-switch
                            v-model="updateForm.isPublic"
                            active-text="公开"
                            inactive-text="不公开"
                          />
                        </el-form-item>
                        <el-form-item v-if="selectedTrainDocument.length !== 0" label="请确定最终版本">
                          <el-radio-group v-model="updateForm.last" style="width:100%">
                            <el-radio v-for="file in selectedTrainDocument" :key="file.webFilesId" :label="file.webFilesId" border style="margin-left:0" @click.native.prevent="clickitem(file.webFilesId)">
                              <template v-if="file.webFilesId != null">
                                {{ file.fileName.substring(0,file.fileName.length - 7) + "-" +file.uploadTime }}
                              </template>
                            </el-radio>
                          </el-radio-group>
                        </el-form-item>
                        <el-form-item v-if="selectedTrainDocument.length === 0" label="请确定最终版本">
                          <el-alert title="暂未提交任何版本" type="warning" center :closable="false" effect="dark" show-icon />
                        </el-form-item>
                      </el-form>
                      <div class="dialog-footer">
                        <el-button @click="editVisible=false">取消</el-button>
                        <el-button type="primary" @click="handleUpdate">保存</el-button>
                      </div>
                    </el-dialog>
                    <!-- 查看详情按钮 -->
                    <el-button type="success" @click="handleGetDetail(scope.row)">查看详情</el-button>
                    <!-- 删除按钮 -->
                    <el-button type="danger" class="el-icon-delete" @click="deleteTrain(scope.row)" />
                  </el-button-group>
                </template>
              </el-table-column>
            </el-table>
            <div>
              <MyPagination ref="childPagination" :top-current-page="currentPage" @selectByPage="smartSelect" />
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
  </div>
</template>

<script>
import HelpHint from '@/views/public/HelpHint'
import { mapGetters } from 'vuex'
import PanThumb from '@/components/PanThumb'
import PDFViewer from '@/views/public/PDFViewer'
import {
  getTrainTypes,
  setTrain,
  deleteTrain,
  getTrains,
  updateTrain,
  getAllVersions,
  getUnhandledTasks,
  getHandledTasks,
  getTeamTrains,
  getTags,
  getAllRoleTypes,
  sendTrainSubmitMail,
  sendTrainReviewMail,
  getTrainsNoPages,
  saveTrainVersion,
  deleteTrainVersion
} from '@/api/training'
import { uploadFile, downloadFileCheckByIDs, downloadFileByIDs, getFilesByIds, deleteFile } from '@/api/upload'
import { getTeacherList } from '@/api/user'
import store from '@/store'
// 老师页面引入
import MyPagination from '@/views/public/MyPagination'
import { fetchImage } from '@/api/image'

export default {
  name: 'Training',
  components: {
    PanThumb,
    HelpHint,
    PDFViewer,
    MyPagination
  },
  data() {
    return {
      downloadProgress: 0,
      downloadProgressDialogVisible: false,
      uploadProgress: 0,
      uploadProgressDialogVisible: false,
      userBlobUrl: '',
      // 共用dataR
      mailSend: false,
      mailSendTo: [],
      sendMail: {
        uid: ''
      },
      tableDataForTeam: [],
      selectedTrainDocument: [],
      // 老师页面dataR
      selectTrainCondition: {
        uid: '',
        supervisor: [],
        tid: [],
        tagids: [],
        tlogic: '1',
        roleids: []
      },
      tableLoading: false,
      multipleSelection: [],
      teacherLists: [],
      currentPage: 1,
      paginationSwitch: false,
      tableData1ForTeacher: [],
      tableData2ForTeacher: [],
      allUsers: [],
      uidToName: {},
      // 学生页面dataR
      labelPosition: 'top',
      dynamicTags1: ['点击左侧按钮，为自己新增一类培养环节'],
      dynamicTags2: ['选择接收人后点击邮件图标，向接收人发送提示邮件'],
      trainPDFUrl: '',
      addRules: {
        tid: [
          { required: true, message: '请选择新增的培养环节', trigger: 'change' }
        ],
        tags: [
          { required: true, message: '请选择标签', trigger: 'change' }
        ],
        title: [
          { required: true, message: '请输入题目', trigger: 'blur' }
        ],
        time: [
          { required: true, message: '请选择日期', trigger: 'change' }
        ],
        isPublic: [
          { required: true, message: '请选择', trigger: 'blur' }
        ]
      },
      setTrainDialogVisible: false,
      activeName: 'first',
      tableDataForStudent: [],
      editVisible: false,
      detailVisible: false,
      uploadVisible: false,
      trainViewDialogVisible: false,
      allTypeName: [],
      tags: [],
      allTags: [],
      allRoles: [],
      setTrainForm: {
        tid: '',
        tagid: '',
        title: '',
        isPublic: true,
        time: '',
        uid: '',
        tags: []
      },
      updateForm: {
        id: '',
        title: '',
        tags: [],
        time: '',
        last: '',
        isPublic: ''
      },
      selectedTrain: {},
      // 拿vids
      selectedTrainBefore: {},
      selectedVidsBefore: [],
      uidToUser: {},
      fileList: [],
      studentLists: [],
      studentListsForNowSupervisor: [],
      version_note: '',
      selectedIds: [],
      uploadFile: undefined,
      uploadUrl: undefined,
      pickerOptions: {
        shortcuts: [{
          text: '7天',
          onClick(picker) {
            const end = new Date()
            // const start = new Date()
            end.setTime(end.getTime() + 3600 * 1000 * 24 * 7)
            picker.$emit('pick', end)
          }
        }, {
          text: '15天',
          onClick(picker) {
            const end = new Date()
            // const start = new Date()
            end.setTime(end.getTime() + 3600 * 1000 * 24 * 15)
            picker.$emit('pick', end)
          }
        }, {
          text: '30天',
          onClick(picker) {
            const end = new Date()
            // const start = new Date()
            end.setTime(end.getTime() + 3600 * 1000 * 24 * 30)
            picker.$emit('pick', end)
          }
        }]
      }
    }
  },
  computed: {
    ...mapGetters([
      'name',
      'avatar',
      'roles'
    ])
  },
  watch: {
    activeName(newValue, oldValue) {
      this.$refs.childPagination.currentPage = 1
      if (this.$store.getters.roles.includes('teacher')) {
        this.fetchTeacherData()
      }
      if (this.activeName === 'third') {
        this.fetchTeamDataByPage()
      }
      if (this.activeName === 'first' && (this.$store.getters.roles.includes('doctor') || this.$store.getters.roles.includes('master') || this.$store.getters.roles.includes('admin'))) {
        this.fetchData()
      }
    }
  },
  mounted() {
    this.initialize()
    this.loadImage(this.$store.getters.avatar)
  },
  updated() {
    const ele = document.getElementById('detailDialog')
    ele.scrollTop = ele.scrollHeight
  },
  inject: ['reload'], // 注入
  methods: {
    deleteFiles() {
      deleteFile([4221]).then(() => {})
    },
    async loadImage(url) {
      try {
        if (url.includes('null')) {
          this.userBlobUrl = ''
          return
        }
        await fetchImage(url).then((res) => {
          this.userBlobUrl = URL.createObjectURL(res.data)
        })
      } catch (error) {
        console.error('There has been a problem with your fetch operation:', error)
      }
    },
    returnTop() {
      const ele = document.getElementById('detailDialog')
      ele.scrollTop = 0
    },
    // teacher methods
    handleSelectButton() {
      this.$refs.childPagination.currentPage = 1
      const arr = this.selectTrainCondition.supervisor ? this.selectTrainCondition.supervisor : []
      if (this.selectTrainCondition.uid !== '' && arr.length !== 0 && arr.indexOf(this.toUserSupervisorId(this.selectTrainCondition.uid)) === -1) {
        this.$message({
          dangerouslyUseHTMLString: true,
          message: '<strong><font color="red">姓名</font></strong>与<strong><font color="red">导师组</font></strong>存在冲突，无法查询',
          type: 'info'
        })
      } else {
        if (this.$store.getters.roles.includes('teacher')) {
          this.fetchTeacherData()
          this.setCurrentLoading()
        }
        if (this.activeName === 'third') {
          this.fetchTeamDataByPage()
          this.setCurrentLoading()
        }
        if (this.$store.getters.roles.includes('admin')) {
          this.fetchData()
        }
      }
    },
    handleSelectionChange(val) {
      this.multipleSelection = val
    },
    handleFilterChange(val) {
      this.filterStatusValueList = []
      for (var i = 0; i < val.filter.length; i++) {
        for (var j = 0; j < this.filterStatus.length; j++) {
          if (this.filterStatus[j].value === val.filter[i]) {
            this.filterStatusValueList.push(this.filterStatus[j].text)
          }
        }
      }
      this.filterBySupervisor(this.filterStatusValueList)
    },
    smartSelect() {
      if (this.$store.getters.roles.includes('teacher')) {
        this.fetchTeacherData()
      }
      if (this.activeName === 'third') {
        this.fetchTeamDataByPage()
      }
      if (((this.$store.getters.roles.includes('doctor') || this.$store.getters.roles.includes('master')) && this.activeName === 'first') || this.$store.getters.roles.includes('admin')) {
        this.fetchData()
      }
    },
    fetchTeacherData() {
      if (this.$store.getters.roles.includes('teacher') && this.activeName === 'first') {
        this.fetchUnhandleDataByPage()
      } else if (this.$store.getters.roles.includes('teacher') && this.activeName === 'second') {
        this.fetchHandleDataByPage()
      }
    },
    fetchUnhandleDataByPage() {
      const dataToSend = {}
      dataToSend.currentPage = this.$refs.childPagination.currentPage
      dataToSend.pageSize = this.$refs.childPagination.pageSize
      dataToSend.uid = this.selectTrainCondition.uid
      dataToSend.tids = this.selectTrainCondition.tid
      dataToSend.supervisor = this.selectTrainCondition.supervisor
      dataToSend.tagids = this.selectTrainCondition.tagids
      dataToSend.tlogic = this.selectTrainCondition.tlogic
      dataToSend.roleids = this.selectTrainCondition.roleids
      getUnhandledTasks(dataToSend).then(res => {
        this.tableData1ForTeacher = res.data.rows
        this.$refs.childPagination.totalCount = res.data.totalCount
      })
    },
    fetchHandleDataByPage() {
      const dataToSend = {}
      dataToSend.currentPage = this.$refs.childPagination.currentPage
      dataToSend.pageSize = this.$refs.childPagination.pageSize
      dataToSend.uid = this.selectTrainCondition.uid
      dataToSend.tids = this.selectTrainCondition.tid
      dataToSend.supervisor = this.selectTrainCondition.supervisor
      dataToSend.tagids = this.selectTrainCondition.tagids
      dataToSend.tlogic = this.selectTrainCondition.tlogic
      dataToSend.roleids = this.selectTrainCondition.roleids
      getHandledTasks(dataToSend).then(res => {
        this.tableData2ForTeacher = res.data.rows
        this.$refs.childPagination.totalCount = res.data.totalCount
      })
    },
    fetchTeamDataByPage() {
      this.tableLoading = true
      const dataToSend = {}
      dataToSend.currentPage = this.$refs.childPagination.currentPage
      dataToSend.pageSize = this.$refs.childPagination.pageSize
      dataToSend.uid = this.selectTrainCondition.uid
      dataToSend.tids = this.selectTrainCondition.tid
      dataToSend.supervisor = this.selectTrainCondition.supervisor
      dataToSend.tagids = this.selectTrainCondition.tagids
      dataToSend.tlogic = this.selectTrainCondition.tlogic
      dataToSend.roleids = this.selectTrainCondition.roleids
      getTeamTrains(dataToSend).then(res => {
        this.tableDataForTeam = res.data.rows
        this.$refs.childPagination.totalCount = res.data.totalCount
      })
      this.tableLoading = false
    },
    toUserSupervisorId(uid) {
      for (let i = 0; i < this.studentLists.length; i++) {
        for (let j = 0; j < this.studentLists[i].student.length; j++) {
          if (this.studentLists[i].student[j].id === uid) {
            return this.studentLists[i].teacher.id
          }
        }
      }
      return ''
    },
    toUserSupervisorName(uid) {
      for (let i = 0; i < this.studentLists.length; i++) {
        for (let j = 0; j < this.studentLists[i].student.length; j++) {
          if (this.studentLists[i].student[j].id === uid) {
            return this.studentLists[i].teacher.username + this.studentLists[i].teacher.name
          }
        }
      }
      return ''
    },
    tidToTypeName(tid) {
      return this.allTypeName[tid - 1].namezh
    },

    async getTeachers() {
      const hasAllUsers = this.$store.getters.alluserflag
      if (!hasAllUsers) {
        await this.$store
          .dispatch('users/getAllUsersNoPages')
          .then(() => {
            this.allUsers = this.$store.state.users.selectUsersInfo
            for (let i = 0; i < this.allUsers.length; i++) {
              this.uidToName[this.allUsers[i].id] = this.allUsers[i].name
            }
          })
          .catch(() => {})
      } else {
        this.allUsers = this.$store.state.users.selectUsersInfo
        for (let i = 0; i < this.allUsers.length; i++) {
          this.uidToName[this.allUsers[i].id] = this.allUsers[i].name
        }
      }
    },

    // 学生页面methods
    setTrain(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          const dataToSend = {}
          dataToSend.tid = this.setTrainForm.tid
          dataToSend.tags = this.setTrainForm.tags
          dataToSend.title = this.setTrainForm.title
          dataToSend.time = this.setTrainForm.time
          dataToSend.isPublic = this.setTrainForm.isPublic === true ? 1 : 0
          if (this.setTrainForm.uid) {
            dataToSend.uid = this.setTrainForm.uid
          } else {
            dataToSend.uid = this.$store.getters.id
          }
          setTrain(dataToSend).then(() => {
            this.fetchData()
          })
          this.setTrainDialogVisible = false
          this.setLoading()
        } else {
          return false
        }
      })
    },
    viewLast(id) {
      let file = {}
      getFilesByIds([id]).then((res) => {
        file = res.data[0]
        this.handleViewById(file)
      })
    },
    downloadLast(id) {
      let file = {}
      getFilesByIds([id]).then((res) => {
        file = res.data[0]
        this.handleDownloadById(file)
      })
    },
    resetForm(formName) {
      this.$nextTick(() => {
        this.$refs[formName].resetFields()
      })
    },
    deleteTrain(row) {
      if (this.$store.getters.roles.includes('doctor') || this.$store.getters.roles.includes('master') && this.activeName === 'first') {
        this.$confirm('该操作将删除"' + row.typeName + '"这一类培养环节及其所有历史记录。确定要删除吗', '警告', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.setLoading()
          deleteTrain(row.id).then((response) => {
            this.fetchData()
          }).catch(() => {})
        }).catch(() => {})
      } else if (this.activeName === 'zero') {
        this.$confirm('该操作将删除这一类培养环节及其所有历史记录。确定要删除吗', '警告', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        }).then(() => {
          this.setLoading()
          deleteTrain(row.id).then((response) => {
            this.fetchData()
          }).catch(() => {})
        }).catch(() => {})
      }
    },
    handleClose(done) {
      this.$confirm('关闭后，你所做的修改将不会被保存。确认关闭吗？')
        .then(res => {
          done()
        })
        .catch(res => {})
    },
    getTrainType() {
      getTrainTypes().then((res) => {
        this.allTypeName = res.data
      })
    },
    getTags() {
      getTags().then((res) => {
        this.allTags = res.data
      })
    },
    getAllRoleTypes() {
      getAllRoleTypes().then((res) => {
        this.allRoles = res.data
      })
    },
    editTrain(scope) {
      this.getTrainDocument(scope.row)
      this.updateForm = JSON.parse(JSON.stringify(scope.row))
      this.updateForm.isPublic = this.updateForm.isPublic === 1
      this.editVisible = true
    },
    fetchData() {
      const dataToSend = {}
      if (this.$store.getters.roles.includes('doctor') || this.$store.getters.roles.includes('master')) {
        dataToSend.uid = this.$store.getters.id
      } else if (this.$store.getters.roles.includes('admin')) {
        dataToSend.uid = ''
        dataToSend.tids = this.selectTrainCondition.tid
        dataToSend.tagids = this.selectTrainCondition.tagids
        dataToSend.tlogic = this.selectTrainCondition.tlogic
        dataToSend.roleids = this.selectTrainCondition.roleids
        dataToSend.supervisor = this.selectTrainCondition.supervisor
        dataToSend.uid = this.selectTrainCondition.uid
        if (this.$store.getters.supervisor !== null && this.$store.getters.supervisor !== undefined && this.$store.getters.supervisor !== '') {
          dataToSend.supervisor = [this.$store.getters.supervisor]
        }
      }
      dataToSend.currentPage = this.$refs.childPagination.currentPage
      dataToSend.pageSize = this.$refs.childPagination.pageSize
      getTrains(dataToSend).then(res => {
        this.tableDataForStudent = res.data.rows
        this.$refs.childPagination.totalCount = res.data.totalCount
      })
    },
    getTrainDocument(train) {
      const dataToSend = {}
      dataToSend.id = train.id
      getAllVersions(dataToSend).then((res) => {
        this.selectedTrainBefore = res.data.train[0]
        this.selectedVidsBefore = res.data.vidsBefore
        this.selectedTrainDocument = []
        if (res.data.notes.length === 0 && res.data.webFiles.length === 0) {
          this.selectedTrainDocument = []
        } else {
          if (res.data.notes.length === 0) {
            for (let index = 0; index < res.data.webFiles.length; index++) {
              const obj = {}
              obj['webFilesId'] = res.data.webFiles[index].id
              obj['fileName'] = res.data.webFiles[index].fileName
              obj['type'] = res.data.webFiles[index].type
              obj['uid'] = res.data.webFiles[index].uid
              obj['uidzh'] = res.data.webFiles[index].uidzh
              obj['fileLink'] = res.data.webFiles[index].fileLink
              obj['fileSize'] = res.data.webFiles[index].fileSize
              obj['note'] = res.data.webFiles[index].note
              obj['uploadTime'] = res.data.webFiles[index].uploadTime
              obj['notesId'] = null
              obj['fid'] = null
              // obj['note']=null
              this.selectedTrainDocument.push(obj)
            }
          } else if (res.data.webFiles.length === 0) {
            for (let index = 0; index < res.data.notes.length; index++) {
              const obj = {}
              obj['notesId'] = res.data.notes[index].id
              obj['fid'] = res.data.notes[index].fid
              obj['uid'] = res.data.note[index].uid
              obj['note'] = res.data.notes[index].note
              obj['uploadTime'] = res.data.notes[index].uploadTime
              obj['webFilesId'] = null
              obj['fileName'] = null
              obj['type'] = null
              obj['fileLink'] = null
              obj['fileSize'] = null
              // obj['note']=null
              this.selectedTrainDocument.push(obj)
            }
          } else {
            for (let index = 0; index < res.data.webFiles.length; index++) {
              const obj = {}
              obj['webFilesId'] = res.data.webFiles[index].id
              obj['fileName'] = res.data.webFiles[index].fileName
              obj['type'] = res.data.webFiles[index].type
              obj['uid'] = res.data.webFiles[index].uid
              obj['uidzh'] = res.data.webFiles[index].uidzh
              obj['fileLink'] = res.data.webFiles[index].fileLink
              obj['fileSize'] = res.data.webFiles[index].fileSize
              obj['uploadTime'] = res.data.webFiles[index].uploadTime
              obj['notesId'] = null
              obj['fid'] = null
              obj['note'] = res.data.webFiles[index].note
              this.selectedTrainDocument.push(obj)
            }
            for (let index = 0; index < res.data.notes.length; index++) {
              const obj = {}
              obj['notesId'] = res.data.notes[index].id
              obj['fid'] = res.data.notes[index].fid
              obj['uid'] = res.data.notes[index].uid
              obj['note'] = res.data.notes[index].note
              obj['uploadTime'] = res.data.notes[index].uploadTime
              obj['webFilesId'] = null
              obj['fileName'] = null
              obj['type'] = null
              obj['fileLink'] = null
              obj['fileSize'] = null
              // obj['note']=null
              this.selectedTrainDocument.push(obj)
            }
          }
        }
        this.selectedTrainDocument.sort((a, b) => a.uploadTime.localeCompare(b.uploadTime))
      }
      )
    },
    clickitem(e) {
      e === this.updateForm.last ? (this.updateForm.last = '') : (this.updateForm.last = e)
    },
    // 编辑的保存功能
    handleUpdate() {
      this.$refs['updateForm'].validate((valid) => {
        if (valid) {
          this.setLoading()
          const dataToSend = {}
          dataToSend.id = this.updateForm.id
          dataToSend.title = this.updateForm.title
          dataToSend.tags = this.updateForm.tags
          dataToSend.time = this.updateForm.time
          dataToSend.isPublic = this.updateForm.isPublic === true ? 1 : 0
          if (!this.updateForm.last) {
            dataToSend.last = -1
          } else {
            dataToSend.last = this.updateForm.last
          }
          updateTrain(dataToSend).then(() => {
            this.editVisible = false
            this.fetchData()
          })
        }
      })
    },
    async handleGetDetail(train) {
      this.selectedTrain = train
      const dataToSend = {}
      dataToSend.id = train.id
      getAllVersions(dataToSend).then((res) => {
        this.selectedTrainBefore = res.data.train[0]
        this.selectedVidsBefore = res.data.vidsBefore
        this.selectedTrainDocument = []
        if (res.data.notes.length === 0 && res.data.webFiles.length === 0) {
          this.selectedTrainDocument = []
        } else {
          if (res.data.notes.length === 0) {
            for (let index = 0; index < res.data.webFiles.length; index++) {
              const obj = {}
              obj['webFilesId'] = res.data.webFiles[index].id
              obj['fileName'] = res.data.webFiles[index].fileName
              obj['type'] = res.data.webFiles[index].type
              obj['uid'] = res.data.webFiles[index].uid
              obj['uidzh'] = res.data.webFiles[index].uidzh
              obj['fileLink'] = res.data.webFiles[index].fileLink
              obj['fileSize'] = res.data.webFiles[index].fileSize
              obj['note'] = res.data.webFiles[index].note
              obj['uploadTime'] = res.data.webFiles[index].uploadTime
              obj['notesId'] = null
              obj['fid'] = null
              // obj['note']=null
              this.selectedTrainDocument.push(obj)
            }
          } else if (res.data.webFiles.length === 0) {
            for (let index = 0; index < res.data.notes.length; index++) {
              const obj = {}
              obj['notesId'] = res.data.notes[index].id
              obj['fid'] = res.data.notes[index].fid
              obj['uid'] = res.data.note[index].uid
              obj['note'] = res.data.notes[index].note
              obj['uploadTime'] = res.data.notes[index].uploadTime
              obj['webFilesId'] = null
              obj['fileName'] = null
              obj['type'] = null
              obj['fileLink'] = null
              obj['fileSize'] = null
              // obj['note']=null
              this.selectedTrainDocument.push(obj)
            }
          } else {
            for (let index = 0; index < res.data.webFiles.length; index++) {
              const obj = {}
              obj['webFilesId'] = res.data.webFiles[index].id
              obj['fileName'] = res.data.webFiles[index].fileName
              obj['type'] = res.data.webFiles[index].type
              obj['uid'] = res.data.webFiles[index].uid
              obj['uidzh'] = res.data.webFiles[index].uidzh
              obj['fileLink'] = res.data.webFiles[index].fileLink
              obj['fileSize'] = res.data.webFiles[index].fileSize
              obj['uploadTime'] = res.data.webFiles[index].uploadTime
              obj['notesId'] = null
              obj['fid'] = null
              obj['note'] = res.data.webFiles[index].note
              this.selectedTrainDocument.push(obj)
            }
            for (let index = 0; index < res.data.notes.length; index++) {
              const obj = {}
              obj['notesId'] = res.data.notes[index].id
              obj['fid'] = res.data.notes[index].fid
              obj['uid'] = res.data.notes[index].uid
              obj['note'] = res.data.notes[index].note
              obj['uploadTime'] = res.data.notes[index].uploadTime
              obj['webFilesId'] = null
              obj['fileName'] = null
              obj['type'] = null
              obj['fileLink'] = null
              obj['fileSize'] = null
              // obj['note']=null
              this.selectedTrainDocument.push(obj)
            }
          }
        }
        this.selectedTrainDocument.sort((a, b) => a.uploadTime.localeCompare(b.uploadTime))
      })
      this.detailVisible = true
    },
    async initialize() {
      if (this.$store.getters.roles.includes('admin')) {
        this.activeName = 'zero'
      }
      await this.getUserLists()
      await this.getTrainType()
      await this.getTags()
      await this.getAllRoleTypes()
      await this.getTeachers()
      if (this.$store.getters.roles.includes('teacher')) {
        await this.fetchTeacherData()
        await this.attentionDialog()
      }
      if (this.$store.getters.roles.includes('master') || this.$store.getters.roles.includes('doctor') || this.$store.getters.roles.includes('admin')) {
        await this.fetchData()
      }
    },
    attentionDialog() {
      this.$notify({
        title: '注意事项',
        message: this.$createElement('i', { style: 'color: teal; white-space: pre-line' }, '批阅任务:最后上传人为学生且未确定最终版本的文件' + '\n' + '已批阅任务:最后上传人为老师且未确定最终版本的文件' + '\n' + '团队培养环节:所有学生的所有培养环节'),
        duration: 20000,
        offset: 45,
        customClass: 'notify-training'
      })
    },
    getUserLists() {
      getTeacherList().then((res) => {
        this.teacherLists = res.data
        this.selectedTeacher = this.teacherLists[0].id
        for (let i = 0; i < this.teacherLists.length; i++) {
          this.studentLists.push({ teacher: this.teacherLists[i], student: [] })
        }
        this.getStudentLists()
      }).catch(() => {
      })
    },
    getStudentLists() {
      const hasAllUsers = store.getters.alluserflag
      if (!hasAllUsers) {
        this.$store.dispatch('users/getAllUsersNoPages').then(() => {
          this.allUsers = this.$store.state.users.selectUsersInfo
          for (let i = 0; i < this.allUsers.length; i++) {
            if (this.allUsers[i].roleszh.includes('博士研究生') || this.allUsers[i].roleszh.includes('硕士研究生') || this.allUsers[i].roleszh.includes('博士毕业生') || this.allUsers[i].roleszh.includes('硕士毕业生')) {
              for (let j = 0; j < this.teacherLists.length; j++) {
                if (this.allUsers[i].supervisor === this.studentLists[j].teacher.id) {
                  this.studentLists[j].student.push(this.allUsers[i])
                }
              }
            }
          }
          for (let i = 0; i < this.studentLists.length; i++) {
            if (this.$store.getters.supervisor !== null && this.$store.getters.supervisor !== '' && this.$store.getters.supervisor !== undefined) {
              if (this.studentLists[i].teacher.id === this.$store.getters.supervisor) {
                this.studentListsForNowSupervisor.push(this.studentLists[i])
              }
            } else {
              this.studentListsForNowSupervisor.push(this.studentLists[i])
            }
          }
          console.log('this.studentListsForNowSupervisor: ', this.studentListsForNowSupervisor)
          this.uidToUser = store.getters.uidToUser
        }).catch(() => {
        })
      } else {
        this.allUsers = this.$store.state.users.selectUsersInfo
        for (let i = 0; i < this.allUsers.length; i++) {
          if (this.allUsers[i].roleszh.includes('博士研究生') || this.allUsers[i].roleszh.includes('硕士研究生') || this.allUsers[i].roleszh.includes('博士毕业生') || this.allUsers[i].roleszh.includes('硕士毕业生')) {
            for (let j = 0; j < this.teacherLists.length; j++) {
              if (this.allUsers[i].supervisor === this.studentLists[j].teacher.id) {
                this.studentLists[j].student.push(this.allUsers[i])
              }
            }
          }
        }
        for (let i = 0; i < this.studentLists.length; i++) {
          if (this.$store.getters.supervisor !== null && this.$store.getters.supervisor !== '' && this.$store.getters.supervisor !== undefined) {
            if (this.studentLists[i].teacher.id === this.$store.getters.supervisor) {
              this.studentListsForNowSupervisor.push(this.studentLists[i])
            }
          } else {
            this.studentListsForNowSupervisor.push(this.studentLists[i])
          }
        }
        console.log('this.studentListsForNowSupervisor: ', this.studentListsForNowSupervisor)
        this.uidToUser = store.getters.uidToUser
      }
    },

    checkType(file, fileList) {
      const fileType = file.name.substring(file.name.lastIndexOf('.'))
      if (fileType !== '.pdf' && fileType !== '.zip' && fileType !== '.rar' && fileType !== '.7z') {
        this.$message({
          type: 'error',
          message: '上传文件格式不正确！'
        })
        fileList.pop()
      } else if (file.size / 1024 / 1024 > 100) {
        this.$message({
          type: 'error',
          message: '上传文件大小不能超过100MB！'
        })
        fileList.pop()
      } else {
        this.uploadFile = file
        this.uploadUrl = URL.createObjectURL(this.uploadFile.raw)
      }
    },
    exceed(files, fileList) {
      this.$message.error('最多上传1个文件！')
    },
    nameIndex(index) {
      return 'out-table' + index
    },
    handleRemove(file, fileList) {
      this.fileList = []
      this.uploadFile = undefined
    },

    // 上传版本
    uploadFunction() {
      const isTeacher = store.getters.roles.includes('teacher')
      const loading = this.$loading({
        lock: true,
        text: 'Loading'
      })
      if (this.version_note === '' && this.uploadFile === undefined) {
        this.$message.error('上传失败！请至少选择一项进行上传')
        loading.close()
        return
      }
      // 在他人环节中上传版本时
      if (this.$store.getters.id !== this.selectedTrain.uid) {
        let note = ''
        if (this.$store.getters.roles.includes('teacher')) {
          note = '确认上传后，该任务将在您的批阅列表中移除，确认上传吗？'
        } else {
          note = '确认上传吗？'
        }
        this.$confirm(note, '温馨提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
          .then(res => {
            const dataToSend = JSON.parse(JSON.stringify(this.selectedTrain))
            const curTime = this.getMyTime2(new Date())
            const formData = new FormData()
            let uploadFid = -1
            // 在他人培养环节中有附件上传时
            if (this.uploadFile !== undefined) {
              formData.append('uploadFile', this.uploadFile.raw)
              formData.append('fileName', this.uidToUser[this.selectedTrain.uid].name + '-' + this.tidToTypeName(this.selectedTrain.tid) + '-' + this.$store.state.user.name + '-' + curTime)
              formData.append('type', this.selectedTrain.typeName)
              formData.append('uid', this.$store.state.user.id)
              formData.append('uidzh', this.$store.state.user.name)
              formData.append('uploadTime', this.getMyTime(new Date()))
              formData.append('fileSize', this.uploadFile.size)
              formData.append('note', this.version_note)
              this.uploadProgressDialogVisible = true
              uploadFile(formData, (e) => {
                this.uploadProgress = Math.round(e.loaded / e.total * 100)
              }).then((res) => {
                setTimeout(() => {
                  this.uploadProgressDialogVisible = false
                  this.uploadProgress = 0
                  this.uploadVisible = false
                  this.detailVisible = false
                }, 1000)
                uploadFid = res.data
                loading.close()
                const saveTrainTo = {}
                let uploadVid = -1
                saveTrainTo.fid = uploadFid
                saveTrainTo.uid = this.$store.state.user.id
                saveTrainTo.note = this.version_note
                saveTrainTo.uploadTime = this.getMyTime(new Date())
                saveTrainVersion(saveTrainTo).then((res) => {
                  uploadVid = res.data
                  const thisTrain = {}
                  thisTrain.id = this.selectedTrain.id
                  getTrainsNoPages(thisTrain).then((res) => {
                    if (res.data[0].vids === '' || res.data[0].vids === null || res.data[0].vids === undefined) {
                      dataToSend.vids = uploadVid
                    } else {
                      dataToSend.vids = res.data[0].vids + ',' + uploadVid
                    }
                    updateTrain(dataToSend).then(() => {
                      if (isTeacher && this.activeName === 'first') {
                        this.fetchUnhandleDataByPage()
                      }
                      this.handleGetDetail(this.selectedTrain)
                      // 发送邮件给学生
                      if (this.mailSend === true) {
                        const sendTo = JSON.parse(JSON.stringify(this.uidToUser[this.selectedTrain.uid]))
                        const sendMailTo = {}
                        sendMailTo.to = sendTo.email
                        sendMailTo.toName = sendTo.name
                        sendMailTo.subject = '培养环节被评阅提醒'
                        sendMailTo.reviewer = this.uidToUser[this.$store.state.user.id].name
                        sendMailTo.title = this.selectedTrain.title
                        sendTrainReviewMail(sendMailTo).then(() => {})
                      }
                      this.uploadVisible = false
                      this.detailVisible = false
                      loading.close()
                    })
                  })
                })
                this.$refs.upload.clearFiles()
              })
            } else {
              // 在他人培养环节中无附件上传时
              this.uploadVisible = false
              this.detailVisible = false
              loading.close()
              const saveTrainTo = {}
              let uploadVid = -1
              saveTrainTo.fid = uploadFid
              saveTrainTo.uid = this.$store.state.user.id
              saveTrainTo.note = this.version_note
              saveTrainTo.uploadTime = this.getMyTime(new Date())
              saveTrainVersion(saveTrainTo).then((res) => {
                uploadVid = res.data
                const thisTrain = {}
                thisTrain.id = this.selectedTrain.id
                getTrainsNoPages(thisTrain).then((res) => {
                  if (res.data[0].vids === '' || res.data[0].vids === null || res.data[0].vids === undefined) {
                    dataToSend.vids = uploadVid
                  } else {
                    dataToSend.vids = res.data[0].vids + ',' + uploadVid
                  }
                  updateTrain(dataToSend).then(() => {
                    this.handleGetDetail(this.selectedTrain)
                    if (isTeacher && this.activeName === 'first') {
                      this.fetchUnhandleDataByPage()
                    }
                    // 发送邮件给学生
                    if (this.mailSend === true) {
                      const sendTo = JSON.parse(JSON.stringify(this.uidToUser[this.selectedTrain.uid]))
                      const sendMailTo = {}
                      sendMailTo.to = sendTo.email
                      sendMailTo.toName = sendTo.name
                      sendMailTo.subject = '培养环节被评阅提醒'
                      sendMailTo.reviewer = this.uidToUser[this.$store.state.user.id].name
                      sendMailTo.title = this.selectedTrain.title
                      sendTrainReviewMail(sendMailTo).then(() => {}
                      )
                    }
                    this.uploadVisible = false
                    this.detailVisible = false
                    loading.close()
                  })
                })
              })
              this.$refs.upload.clearFiles()
            }
            this.setTeamLoading()
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消删除'
            })
            loading.close()
          }).finally(() => {
            this.fileList = []
            this.uploadFile = undefined
            this.uploadUrl = undefined
          })
      } else {
        let note = ''
        note = '确认上传吗？'
        this.$confirm(note, '温馨提示', {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning'
        })
          .then(res => {
            const dataToSend = JSON.parse(JSON.stringify(this.selectedTrain))
            const curTime = this.getMyTime2(new Date())
            const formData = new FormData()
            let uploadFid = -1
            // 个人培养环节有附件上传时
            if (this.uploadFile !== undefined) {
              formData.append('uploadFile', this.uploadFile.raw)
              formData.append('fileName', this.uidToUser[this.selectedTrain.uid].name + '-' + this.tidToTypeName(this.selectedTrain.tid) + '-' + this.$store.state.user.name + '-' + curTime)
              formData.append('type', this.selectedTrain.typeName)
              formData.append('uid', this.$store.state.user.id)
              formData.append('uidzh', this.$store.state.user.name)
              formData.append('uploadTime', this.getMyTime(new Date()))
              formData.append('fileSize', this.uploadFile.size)
              formData.append('note', this.version_note)
              this.uploadProgressDialogVisible = true
              uploadFile(formData, (e) => {
                this.uploadProgress = Math.round(e.loaded / e.total * 100)
              }).then((res) => {
                setTimeout(() => {
                  this.uploadProgressDialogVisible = false
                  this.uploadProgress = 0
                  this.uploadVisible = false
                  this.detailVisible = false
                }, 1000)
                uploadFid = res.data
                loading.close()
                const saveTrainTo = {}
                let uploadVid = -1
                saveTrainTo.fid = uploadFid
                saveTrainTo.uid = this.$store.state.user.id
                saveTrainTo.note = this.version_note
                saveTrainTo.uploadTime = this.getMyTime(new Date())
                saveTrainVersion(saveTrainTo).then((res) => {
                  uploadVid = res.data
                  const thisTrain = {}
                  thisTrain.id = this.selectedTrain.id
                  getTrainsNoPages(thisTrain).then((res) => {
                    if (res.data[0].vids === '' || res.data[0].vids === null || res.data[0].vids === undefined) {
                      dataToSend.vids = uploadVid
                    } else {
                      dataToSend.vids = res.data[0].vids + ',' + uploadVid
                    }
                    updateTrain(dataToSend).then(() => {
                      this.handleGetDetail(this.selectedTrain)
                      // 发送邮件给老师
                      if (this.mailSend === true) {
                        for (let i = 0; i < this.mailSendTo.length; i++) {
                          const sendMailTo = {}
                          sendMailTo.to = this.mailSendTo[i].email
                          sendMailTo.toName = this.mailSendTo[i].name
                          sendMailTo.subject = '培养环节提交提醒'
                          sendMailTo.uploader = this.uidToUser[this.selectedTrain.uid].name
                          sendMailTo.trainType = this.tidToTypeName(this.selectedTrain.tid)
                          sendMailTo.title = this.selectedTrain.title
                          sendTrainSubmitMail(sendMailTo).then(() => {})
                        }
                      }
                    })
                  })
                })
                this.$refs.upload.clearFiles()
              }).finally(() => {
                this.fileList = []
                this.uploadFile = undefined
                this.uploadUrl = undefined
              })
            } else { // 个人培养环节无附件上传时
              this.uploadVisible = false
              this.detailVisible = false
              loading.close()
              const saveTrainTo = {}
              let uploadVid = -1
              saveTrainTo.fid = uploadFid
              saveTrainTo.uid = this.$store.state.user.id
              saveTrainTo.note = this.version_note
              saveTrainTo.uploadTime = this.getMyTime(new Date())
              saveTrainVersion(saveTrainTo).then((res) => {
                uploadVid = res.data
                const thisTrain = {}
                thisTrain.id = this.selectedTrain.id
                getTrainsNoPages(thisTrain).then((res) => {
                  if (res.data[0].vids === '' || res.data[0].vids === null || res.data[0].vids === undefined) {
                    dataToSend.vids = uploadVid
                  } else {
                    dataToSend.vids = res.data[0].vids + ',' + uploadVid
                  }
                  updateTrain(dataToSend).then(() => {
                    this.handleGetDetail(this.selectedTrain)
                    this.uploadVisible = false
                    this.detailVisible = false
                    // 发送邮件给老师
                    if (this.mailSend === true) {
                      for (let i = 0; i < this.mailSendTo.length; i++) {
                        const sendMailTo = {}
                        sendMailTo.to = this.mailSendTo[i].email
                        sendMailTo.toName = this.mailSendTo[i].name
                        sendMailTo.subject = '培养环节提交提醒'
                        sendMailTo.uploader = this.uidToUser[this.selectedTrain.uid].name
                        sendMailTo.trainType = this.tidToTypeName(this.selectedTrain.tid)
                        sendMailTo.title = this.selectedTrain.title
                        sendTrainSubmitMail(sendMailTo).then(() => {})
                      }
                    }
                  })
                })
              })
            }
            this.handleGetDetail(this.selectedTrain)
          }).catch(() => {
            this.$message({
              type: 'info',
              message: '已取消删除'
            })
            loading.close()
          })
      }
    },
    setDefaultNote() {
      this.defaultStr = '修改意见-'
      var teacherArr = this.studentLists
      for (var i = 0; i < teacherArr.length; i++) {
        this.defaultStr += teacherArr[i].teacher.name + '老师:'
      }
      return this.defaultStr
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
      const date = new Date(timestamp)
      const Y = date.getFullYear() - 2000 + ''
      const M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1) + ''
      const D = (date.getDate() < 10 ? '0' + date.getDate() : date.getDate()) + ''
      return Y + M + D
    },
    handleView(file) {
      if (file.fileLink.substring(file.fileLink.lastIndexOf('.')) !== '.pdf') {
        this.$message({
          message: '压缩文件格式暂不支持预览',
          type: 'error'
        })
        return
      }
      downloadFileCheckByIDs([file.webFilesId]).then((res1) => {
        this.downloadProgressDialogVisible = true
        downloadFileByIDs(res1.data, (e) => {
          this.downloadProgress = Math.round(e.loaded / e.total * 100)
        }).then((res2) => {
          this.trainPDFUrl = this.getObjectURL(res2.data)
          setTimeout(() => {
            this.downloadProgressDialogVisible = false
            this.downloadProgress = 0
          }, 1000)
        }).catch(() => {})
      })
      this.trainViewDialogVisible = true
    },
    handleViewById(file) {
      if (file.fileLink.substring(file.fileLink.lastIndexOf('.')) !== '.pdf') {
        this.$message({
          message: '压缩文件格式暂不支持预览',
          type: 'error'
        })
        return
      }
      downloadFileCheckByIDs([file.id]).then((res1) => {
        this.downloadProgressDialogVisible = true
        downloadFileByIDs(res1.data, (e) => {
          this.downloadProgress = Math.round(e.loaded / e.total * 100)
        }).then((res2) => {
          this.trainPDFUrl = this.getObjectURL(res2.data)
          setTimeout(() => {
            this.downloadProgressDialogVisible = false
            this.downloadProgress = 0
          }, 1000)
        }).catch(() => {})
      })
      this.trainViewDialogVisible = true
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
    },
    handleDownload(file) {
      setTimeout(() => {
        downloadFileCheckByIDs(file.webFilesId).then((res) => {
          this.downloadProgressDialogVisible = true
          downloadFileByIDs(file.webFilesId, (e) => {
            this.downloadProgress = Math.round(e.loaded / e.total * 100)
          }).then((res) => {
            setTimeout(() => {
              this.downloadProgressDialogVisible = false
              this.downloadProgress = 0
            }, 1000)
            const blob = res.data
            const reader = new FileReader()
            reader.readAsDataURL(blob)
            reader.onload = (e) => {
              // 模拟a标签点击
              const a = document.createElement('a')
              const strSplit = file.fileLink.split('.')
              a.download = file.fileName + '.' + strSplit[strSplit.length - 1]
              a.href = e.target.result
              document.body.appendChild(a)
              a.click()
              document.body.removeChild(a)
            }
            return res
          }).finally(() => {
          })
        })
      }, 500)
    },
    handleDownloadById(file) {
      setTimeout(() => {
        downloadFileCheckByIDs(file.id).then((res) => {
          this.downloadProgressDialogVisible = true
          downloadFileByIDs(file.id, (e) => {
            this.downloadProgress = Math.round(e.loaded / e.total * 100)
          }).then((res) => {
            setTimeout(() => {
              this.downloadProgressDialogVisible = false
              this.downloadProgress = 0
            }, 1000)
            const blob = res.data
            const reader = new FileReader()
            reader.readAsDataURL(blob)
            reader.onload = (e) => {
              // 模拟a标签点击
              const a = document.createElement('a')
              const strSplit = file.fileLink.split('.')
              a.download = file.fileName + '.' + strSplit[strSplit.length - 1]
              a.href = e.target.result
              document.body.appendChild(a)
              a.click()
              document.body.removeChild(a)
            }
            return res
          }).finally(() => {
          })
        })
      }, 500)
    },
    handleDelete(row, selectedTrainDocument) {
      this.$confirm('此操作将永久删除选中的记录, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        if (row.webFilesId != null) {
          this.deleteSingle(row.webFilesId, 1, row)
        } else {
          this.deleteSingle(row.notesId, 0, row)
        }
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        })
      })
    },
    deleteSingle(id, fileExit, row) {
      this.selectedIds = []
      this.selectedIds[0] = id
      // 删除有文件的一条时
      if (row.webFilesId !== null) {
        if (id === this.selectedTrain.last) {
          this.$message.error('当前文件被确定为最终版本，请取消链接后再进行尝试！')
          return
        } else {
          fileExit = 1
          const dataToSend1 = {}
          dataToSend1.id = id
          dataToSend1.fileExit = fileExit
          deleteTrainVersion(dataToSend1).then((res) => {
            const vid = res.data
            var leftVids = []
            this.$store.dispatch('files/delete', this.selectedIds).then(() => {
              for (let i = 0; i < this.selectedVidsBefore.length; ++i) {
                if (this.selectedVidsBefore[i] !== vid) {
                  leftVids.push(this.selectedVidsBefore[i])
                }
              }
              leftVids = leftVids.join(',')
              const dataToSend = JSON.parse(JSON.stringify(this.selectedTrain))
              dataToSend.vids = leftVids
              updateTrain(dataToSend).then(() => {
                this.detailVisible = false
                this.handleGetDetail(this.selectedTrain)
              })
            }).catch(() => {})
            this.setTeamLoading()
          }).catch(() => {})
        }
      } else { // 删除无文件的一条时
        fileExit = 0
        const dataToSend1 = {}
        dataToSend1.id = id
        dataToSend1.fileExit = fileExit
        deleteTrainVersion(dataToSend1).then((res) => {
          const vid = res.data
          var leftVids = []
          for (let i = 0; i < this.selectedVidsBefore.length; ++i) {
            if (this.selectedVidsBefore[i] !== vid) {
              leftVids.push(this.selectedVidsBefore[i])
            }
          }
          leftVids = leftVids.join(',')
          const dataToSend = JSON.parse(JSON.stringify(this.selectedTrain))
          dataToSend.vids = leftVids
          updateTrain(dataToSend).then(() => {
            this.detailVisible = false
            this.handleGetDetail(this.selectedTrain)
          })
          this.setTeamLoading()
        }).catch(() => {})
      }
    },
    handleCloseTag(tag) {
      this.dynamicTags1.splice(this.dynamicTags1.indexOf(tag), 1)
    },
    setLoading() {
      const loading = this.$loading({
        lock: true,
        text: 'Loading'
      })
      setTimeout(() => {
        loading.close()
      }, 500)
    },
    setTeamLoading() {
      const loading = this.$loading({
        lock: true,
        text: 'Loading'
      })
      setTimeout(() => {
        loading.close()
      }, 500)
    },
    setCurrentLoading() {
      const loading = this.$loading({
        lock: true,
        text: 'Loading'
      })
      setTimeout(() => {
        loading.close()
      }, 500)
    }
  }
}
</script>

<style scoped>
/* 共用css */
::v-deep .el-timeline-item__tail {
  border-left: 2px solid #28567f;
}
.upload{
  margin-left: 9%;
}

/* 老师页面css */
.search{
  margin-left: 20px;
  margin-top: 10px;
}
/* 学生页面css */
.panThumb {
  z-index: 100;
  height: 100px !important;
  width: 100px !important;
  position: relative !important;
  top: 0px;
  left: 0px;
  border: 5px solid #ffffff;
  background-color: #fff;
  margin: auto;
  box-shadow: none !important;
}

.welcomeSpan {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  margin-left: 3%;
  font-size: 20px;
  color: red;
}

/* ::v-deep .el-radio-button{
  display: block;
  line-height: 30px;
  width: 100%;
  white-space: normal;
  margin-left: 0;
}
.el-radio-button:focus:not(.is-focus):not(:active) {
  -webkit-box-shadow: 0 0 2px 2px #fff;
  box-shadow: 0 0 2px 2px #fff;
}
.el-radio-button__inner {
  border-left: 1px solid #d8dce5
} */
::v-deep .el-radio{
  display: block;
  margin:10px 0;

}
.el-textarea__inner {
  width: 95%;
}

#upload-v >>> .el-upload.el-upload--text {
  width: 100%;
}
#upload-v >>> .el-upload-dragger {
  width: 95%;
}

.form-update {
  width: 46%;
  margin-right: 4%;
  display: inline-block;
}
.form-add {
  width: 46%;
  margin-right: 4%;
  display: inline-block;
}

#searchForm >>> .el-form-item__label {
  font-size: 12.5px;
}
</style>
