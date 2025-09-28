<template>
  <div class="info-container">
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
    <el-card class="box-card">
      <div>
        1、“设备负责人”一栏，如果该设备已经被某人使用则填写该使用人的名字，为公用物品（如打印机、书籍等物品）则填写“管理员”。
        <br>
        2、“所属导师”一栏填写学生的导师，如果为公共物品则。。。。
        <br>
        3、“购买价格”一栏只用填写100，不用加上“元”。
        <br>
        4、“所属实验室”一栏填写408或者310。
        <br>
        5、“后买日期”和“报废日期”使用“2022-09-10”的格式，“报废日期”填写设备的大概报废时间，不用具体的时间。
      </div>
    </el-card>
    <div class="el-select-container">
      <el-select v-model="chosenEquipmentNames" class="el-select-divider" multiple collapse-tags filterable placeholder="设备类别">
        <el-option v-for="item in equipmentNames" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-select v-model="chosenUsers" class="el-select-divider" multiple collapse-tags filterable placeholder="负责人">
        <el-option v-for="item in users" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-select v-model="chosenMentors" class="el-select-divider" multiple collapse-tags filterable placeholder="导师">
        <el-option v-for="item in mentors" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-select v-model="chosenStatues" class="el-select-divider" multiple collapse-tags filterable placeholder="设备状态">
        <el-option v-for="item in statues" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-select v-model="chosenLabs" class="el-select-divider" multiple collapse-tags filterable placeholder="实验室">
        <el-option v-for="item in labs" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-button type="primary" icon="el-icon-search" circle class="el-button-divider" @click="select" />
      <el-button type="danger" icon="el-icon-close" circle class="el-button-divider" @click="clearFilter" />
      <el-button type="success" icon="el-icon-plus" circle class="el-button-divider" @click="addEquipment" />
      <el-upload style="display: inline-block;" :auto-upload="false" :show-file-list="false" action accept=".xlsx, .xls" :limit="1" :on-change="handleFileParse">
        <el-button type="success" icon="el-icon-plus" round>批量添加</el-button>
      </el-upload>
      <el-upload v-if="uploadFileButtonVisible" ref="uploadFile" style="display: inline-block; margin-left: 5px" :auto-upload="false" :show-file-list="false" action accept=".xlsx, .xls" :limit="1" :on-change="handleUploadTemplateExcel">
        <el-button type="success" icon="el-icon-upload2" round>上传模板</el-button>
      </el-upload>
      <el-upload v-if="updateFileButtonVisible" ref="updateFile" style="display: inline-block; margin-left: 5px" :auto-upload="false" :show-file-list="false" action accept=".xlsx, .xls" :limit="1" :on-change="handleUpdateTemplateExcel">
        <el-button type="success" icon="el-icon-upload2" round>更新模板</el-button>
      </el-upload>
      <el-button v-if="downloadFileButtonVisible" type="primary" style="margin-left: 5px" icon="el-icon-download" round @click="handleDownload"> 下载模板 </el-button>
      <el-button v-if="downloadFileButtonVisible" type="danger" style="margin-left: 5px" icon="el-icon-close" round @click="handleDeleteTemplateExcel">删除模板</el-button>
      <el-button v-if="curRole === 'admin'" type="danger" style="margin-left: 5px" icon="el-icon-delete" round @click="deleteSelectLine">删除选中</el-button>
    </div>
    <!-- 表格 -->
    <el-table ref="filterTable" class="info-container" :data="tableData" style="width: 98%" stripe border highlight-current-row @selection-change="selectionLineChangeHandle">
      <el-table-column header-align="center" align="center" type="selection" width="40px" />
      <el-table-column type="index" width="50" label="序号" header-align="center" align="center" />
      <el-table-column prop="equipmentName" label="设备类别" header-align="center" align="center" />
      <el-table-column prop="equipmentType" label="设备型号" header-align="center" align="center" />
      <el-table-column prop="equipmentTrueName" label="设备名称" header-align="center" align="center" />
      <el-table-column prop="date" label="购买日期" header-align="center" align="center" />
      <el-table-column prop="scrapDate" label="预期报废日期" header-align="center" align="center" />
      <el-table-column prop="user" label="负责人" header-align="center" align="center" />
      <el-table-column prop="price" label="价格" width="80px" header-align="center" align="center" />
      <el-table-column prop="amount" label="数量" width="80px" header-align="center" align="center" />
      <el-table-column prop="mentor" label="导师" header-align="center" align="center">
        <template slot-scope="scope">
          <el-tag :type="setMentorType(scope.row.mentor)" disable-transitions effect="plain">{{ scope.row.mentor }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="lab" label="实验室" header-align="center" align="center" />
      <el-table-column prop="status" label="设备状态" header-align="center" align="center">
        <template slot-scope="scope">
          <el-tag :type="setStatusType(scope.row.status)" disable-transitions effect="dark">{{ scope.row.status }}</el-tag>
        </template>
      </el-table-column>

      <el-table-column fixed="right" label="操作" min-width="200px" header-align="center" align="center">
        <template slot-scope="scope">
          <!-- 详情 -->
          <el-button type="primary" icon="el-icon-folder-opened" circle @click="showDetail(scope)" />
          <!-- 修改 -->
          <el-button v-if="curRole === 'admin'" type="success" icon="el-icon-edit" circle @click="editDetail(scope)" />
          <!-- 归还 -->
          <el-button v-if="scope.row.status === '在用' || scope.row.status === '维修'" :disabled="curRole !== 'admin' && uNameToId[scope.row.user] !== curUserId || scope.row.status === '维修'" type="info" icon="el-icon-paperclip" circle @click="returnEquipment(scope)" />
          <!-- 租借 -->
          <el-button v-if="scope.row.status === '空闲'" type="warning" icon="el-icon-s-flag" circle @click="rentEquipment(scope)" />
          <!-- 维修 -->
          <el-button v-if="scope.row.status !== '维修'" style="background-color: #FFFFFF" :disabled="curRole !== 'admin' && uNameToId[scope.row.user] !== curUserId" icon="el-icon-repair" circle @click="repairRecord(scope)" />
          <!-- 维修完成 -->
          <el-button v-if="scope.row.status === '维修'" style="background-color: #FFFFFF" :disabled="curRole !== 'admin' && uNameToId[scope.row.user] !== curUserId" icon="el-icon-check" circle @click="repairedRecord(scope)" />
          <!-- 删除 -->
          <el-button type="danger" icon="el-icon-delete" :disabled="curRole !== 'admin' && uNameToId[scope.row.user] !== curUserId" circle @click="deleteEquipment(scope)" />
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <div class="pagination-container">
      <el-pagination :page-sizes="[8, 20, 50, 100]" :page-size.sync="pageSize" :current-page.sync="currentPage" background layout="sizes, prev, pager, next" :total="total" @size-change="handleSizeChange" @current-change="handleCurrentChange" />
    </div>
    <!-- 抽屉 -->
    <el-drawer title="设备详情" append-to-body :visible.sync="detailDrawerVisible" :direction="direction" :before-close="handleClose">
      <el-descriptions class="el-descriptions-container">
        <el-descriptions-item label="设备id">{{ temp.id }}</el-descriptions-item>
        <el-descriptions-item label="设备类别">{{ temp.equipmentName }}</el-descriptions-item>
        <el-descriptions-item label="设备型号">{{ temp.equipmentType }}</el-descriptions-item>
        <el-descriptions-item label="购买日期">{{ temp.date }}</el-descriptions-item>
        <el-descriptions-item label="报废日期">{{ temp.scrapDate }}</el-descriptions-item>
        <el-descriptions-item label="负责人">{{ temp.user }}</el-descriptions-item>
        <el-descriptions-item label="导师">{{ temp.mentor }}</el-descriptions-item>
        <el-descriptions-item label="价格">{{ temp.price }}</el-descriptions-item>
        <el-descriptions-item label="数量">{{ temp.amount }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ temp.status }}</el-descriptions-item>
        <el-descriptions-item label="备注">
          <el-tag size="small">学校</el-tag>
        </el-descriptions-item>
      </el-descriptions>
      <div class="radio" style="margin-left: 20px;">
        排序：
        <el-radio-group v-model="reverse">
          <el-radio :label="true">倒序</el-radio>
          <el-radio :label="false">正序</el-radio>
        </el-radio-group>
      </div>
      <br>
      <div>
        <el-timeline :reverse="reverse">
          <el-timeline-item v-for="(activity, index) in timeLineData" :key="index" :timestamp="activity.date">
            {{ activity.usage }}
          </el-timeline-item>
        </el-timeline>
      </div>

    </el-drawer>
    <el-drawer title="修改信息" append-to-body :visible.sync="editDrawerVisible" :direction="direction" :before-close="handleClose">
      <el-form ref="editData" :rules="addFormRules" class="el-form-in-el-drawer-container" :model="editData" label-width="auto" label-position="right">
        <el-row>
          <el-col :span="12">
            <el-form-item label="设备类别">
              <el-select v-model="editData.equipmentName" placeholder="请选择设备类别" style="width: 150px">
                <el-option v-for="item in equipmentNames" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备型号" class="el-form-item-divider">
              <el-input v-model="editData.equipmentType" placeholder="请输入设备型号" style="width: 150px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="设备名称">
              <el-input v-model="editData.equipmentTrueName" placeholder="请输入设备型号" style="width: 150px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="详细参数" class="el-form-item-divider">
              <el-input v-model="editData.parameter" placeholder="请输入详细参数" style="width: 150px" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="入库日期">
              <el-date-picker key="1" v-model="editData.date" type="date" placeholder="选择入库日期" style="width: 150px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="报废日期" class="el-form-item-divider">
              <el-date-picker key="2" v-model="editData.scrapDate" type="date" placeholder="选择预期报废日期" align="center" style="width: 150px;" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="负责人">
              <el-select v-model="editData.user" placeholder="请选择负责人" style="width: 150px" filterable>
                <el-option v-for="item in users" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="导师" class="el-form-item-divider">
              <el-select v-model="editData.mentor" placeholder="请选择导师" style="width: 150px" filterable>
                <el-option v-for="item in mentors" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="单价" prop="price">
              <el-input v-model.number="editData.price" placeholder="请输入单价" style="width: 150px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="数量" prop="amount" class="el-form-item-divider">
              <el-input v-model="editData.amount" placeholder="请输入数量" style="width: 150px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="editData.status" placeholder="请选择设备状态" style="width: 150px" filterable>
                <el-option v-for="item in statues" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="实验室" class="el-form-item-divider">
              <el-select v-model="editData.lab" placeholder="请选择所属实验室" style="width: 150px" filterable>
                <el-option v-for="item in labs" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item class="el-form-item-center">
          <el-button type="primary" round @click="editDialogVisible = true">修改</el-button>
          <el-button round @click.native="editDrawerVisible = false">取消</el-button>
        </el-form-item>
      </el-form>
    </el-drawer>

    <el-dialog class="el-dialog__wrapper" title="租借确认" append-to-body :visible.sync="rentDialogVisible" width="25%" :before-close="handleClose">
      <el-form ref="rentData" :model="rentData" label-width="auto" label-position="right">
        <el-form-item label="租借人">
          <el-select v-model="rentData.user" placeholder="请选择负责人" style="width: 200px" disabled filterable>
            <el-option v-for="item in users" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="设备id">
          <el-input v-model="rentData.equipmentId" disabled placeholder="" style="width: 200px" />
        </el-form-item>
        <el-form-item label="租借用途">
          <el-input v-model="rentData.purpose" placeholder="" style="width: 200px" />
        </el-form-item>
        <el-form-item label="租借日期">
          <el-date-picker v-model="rentData.borrowDate" type="date" placeholder="选择租借日期" style="width: 200px" />
        </el-form-item>
        <el-form-item label="归还日期">
          <el-date-picker v-model="rentData.returnDate" type="date" placeholder="选择归还日期" align="center" style="width: 200px;" />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click.native="rentConfirm">确 定</el-button>
        <el-button @click.native="rentDialogVisible = false">取 消</el-button>
      </span>
    </el-dialog>

    <el-dialog class="el-dialog__wrapper" title="维修记录" append-to-body :visible.sync="repairDialogVisible" width="25%" :before-close="handleClose">
      <el-form ref="repairData" :model="repairData" label-width="auto" label-position="right">
        <el-form-item label="负责人">
          <el-select v-model="repairData.user" placeholder="请选择负责人" style="width: 200px" disabled filterable>
            <el-option v-for="item in users" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="设备id">
          <el-input v-model="repairData.equipmentId" disabled placeholder="" style="width: 200px" />
        </el-form-item>
        <el-form-item label="维修原因">
          <el-input v-model="repairData.reason" placeholder="" style="width: 200px" />
        </el-form-item>
        <el-form-item label="当前日期">
          <el-date-picker v-model="repairData.date" type="date" placeholder="选择租借日期" disabled style="width: 200px" />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click.native="repairConfirm">确 定</el-button>
        <el-button @click.native="repairDialogVisible = false">取 消</el-button>
      </span>
    </el-dialog>

    <el-dialog class="el-dialog__wrapper" title="" append-to-body :visible.sync="returnDialogVisible" width="15%" :before-close="handleClose">
      <span style="font-size: 20px;">是否确认归还？</span>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click.native="returnConfirm">确 定</el-button>
        <el-button @click.native="returnDialogVisible = false">取 消</el-button>
      </span>
    </el-dialog>

    <el-dialog class="el-dialog__wrapper" title="确认维修完成？" append-to-body :visible.sync="repairedDialogVisible" width="15%" :before-close="handleClose">
      <el-form ref="repairData" :model="repairedData" label-width="auto" label-position="right">
        <el-form-item label="负责人">
          <el-select v-model="repairedData.user" placeholder="请选择负责人" style="width: 200px" disabled filterable>
            <el-option v-for="item in users" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="设备id">
          <el-input v-model="repairedData.equipmentId" disabled placeholder="" style="width: 200px" />
        </el-form-item>
        <el-form-item label="维修价格">
          <el-input v-model.number="repairedData.price" placeholder="" style="width: 200px" />
        </el-form-item>
        <el-form-item label="当前日期">
          <el-date-picker v-model="repairedData.date" type="date" placeholder="选择租借日期" disabled style="width: 200px" />
        </el-form-item>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click.native="repairedConfirm">确 定</el-button>
        <el-button @click.native="repairedDialogVisible = false">取 消</el-button>
      </span>
    </el-dialog>

    <el-dialog class="el-dialog__wrapper" title="" append-to-body :visible.sync="deleteDialogVisible" width="15%" :before-close="handleClose">
      <span style="font-size: 20px;">是否确认删除？</span>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click.native="deleteConfirm">确 定</el-button>
        <el-button @click.native="deleteDialogVisible = false">取 消</el-button>
      </span>
    </el-dialog>

    <el-dialog class="el-dialog__wrapper" title="" append-to-body :visible.sync="editDialogVisible" width="15%" :before-close="handleClose">
      <span style="font-size: 20px;">是否确认修改？</span>
      <span slot="footer" class="dialog-footer">
        <el-button type="primary" @click.native="editConfirm">确 定</el-button>
        <el-button @click.native="editDialogVisible = false">取 消</el-button>
      </span>
    </el-dialog>

    <el-dialog class="el-dialog__wrapper" title="添加设备" append-to-body width="40%" :visible.sync="addDialogVisible" :before-close="handleClose">
      <el-form ref="addData" :model="addData" label-width="auto" :rules="addFormRules" label-position="left">
        <el-row>
          <el-col :span="12">
            <el-form-item label="设备类别" required>
              <el-select v-model="addData.equipmentName" placeholder="请选择设备类别" style="width: 200px">
                <el-option v-for="item in equipmentNames" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备型号" class="el-form-item-divider" required>
              <el-input v-model="addData.equipmentType" placeholder="请输入设备型号" style="width: 200px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="设备名称" required>
              <el-input v-model="addData.equipmentTrueName" placeholder="请输入设备型号" style="width: 200px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="到期报废" class="el-form-item-divider">
              <el-switch v-model="addData.isScraped" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="入库日期" required>
              <el-date-picker v-model="addData.date" type="date" placeholder="选择入库日期" style="width: 200px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item v-if="addData.isScraped" label="报废日期" class="el-form-item-divider">
              <el-date-picker v-model="addData.scrapDate" type="date" placeholder="选择报废日期" style="width: 200px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="负责人" required>
              <el-select v-model="addData.user" placeholder="请选择负责人" :disabled="addDataUserDisabled" style="width: 200px" filterable>
                <el-option v-for="item in users" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="导师" class="el-form-item-divider" required>
              <el-select v-model="addData.mentor" placeholder="请选择导师" style="width: 200px" filterable>
                <el-option v-for="item in mentors" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="单价" prop="price" required>
              <el-input v-model.number="addData.price" placeholder="请输入单价" style="width: 200px" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="数量" class="el-form-item-divider" prop="amount" required>
              <el-input v-model.number="addData.amount" placeholder="请输入数量" style="width: 200px" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="状态" required>
              <el-select v-model="addData.status" placeholder="请选择设备状态" style="width: 200px" filterable>
                <el-option v-for="item in statues" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="实验室" class="el-form-item-divider" required>
              <el-select v-model="addData.lab" placeholder="请选择所属实验室" style="width: 200px" filterable>
                <el-option v-for="item in labs" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="详细参数">
          <el-input v-model="addData.parameter" placeholder="请输入详细参数" style="width: 200px" />
        </el-form-item>
        <el-form-item class="el-form-item-center">
          <el-button type="primary" round @click="addConfirm">创建</el-button>
          <el-button type="success" round @click="resetAddData">重置</el-button>
          <el-button round @click.native="addDialogVisible = false">取消</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>

<style >
.el-form-in-el-drawer-container {
  margin-left: 20px;
  margin-top: 100px;
}
.el-descriptions-container {
  margin-left: 20px;
}
.el-form-item-center {
  margin-left: 0px;
  padding: 0;
  text-align: center;
}
.el-form-item-center .el-form-item__content {
  margin-left: 0px !important;
}
.el-form-item-divider {
  margin-left: 10px;
}
.el-dialog .el-dialog__body {
  display: flex;
  justify-content: center;
  align-items: center;
}

.v-modal {
  opacity: 0;
  background: rgba(255, 255, 255, 0.5);
  z-index: 10000;
}
.el-table .warning-row {
  background: oldlace;
}

.el-table .success-row {
  background: #f0f9eb;
}

.info-container {
  margin: 0 auto;
  margin-top: 20px;
}

.pagination-container {
  margin-top: 10px;
  text-align: center;
  margin-bottom: 10px;
}

.box-card {
  width: 98%;
  height: 150px;
  margin: 0 auto;
  margin-top: 20px;
  margin-bottom: 20px;
}

.el-select-container {
  width: 98%;
  margin: 0 auto;
}
.el-select-divider {
  width: 165px;
  margin-right: 5px;
}
.el-button-divider {
  margin-left: 0px !important;
  margin-right: 5px;
}
.el-dialog__wrapper {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  overflow: auto;
  margin: 0;
}
.el-dialog {
  display: flex;
  display: -ms-flex; /* 兼容IE */
  flex-direction: column;
  -ms-flex-direction: column; /* 兼容IE */
  margin: 0 !important;
  position: absolute;
  top: 40%;
  left: 50%;
  transform: translate(-50%, -50%);
  max-height: calc(100% - 30px);
  max-width: calc(100% - 30px);
}
.el-dialog .el-dialog__body {
  max-height: 100%;
  flex: 1;
  -ms-flex: 1 1 auto; /* 兼容IE */
  overflow-y: auto;
  overflow-x: hidden;
}
</style>

<script>
import { getAllUsersNoPages } from '@/api/user'
import { getPage, getFilters, getTypes, deleteDevice, addDevice, editDevice, rentDevice, returnDevice, deviceTimeLine, repairDevice, repairedDevice } from '@/api/equipment'
import { uploadFile, downloadFileCheckByIDs, downloadFileByIDs, updateFile, deleteFile, getFiles } from '@/api/upload'
import * as XLSX from 'xlsx'

export default {
  name: 'EquipmentInfo',
  data() {
    return {
      downloadProgress: 0,
      uploadProgress: 0,
      downloadProgressDialogVisible: false,
      uploadProgressDialogVisible: false,
      tableData: [],
      equipmentNames: [],
      chosenEquipmentNames: [],
      mentors: [],
      chosenMentors: [],
      statues: [],
      chosenStatues: [],
      users: [],
      chosenUsers: [],
      labs: [],
      chosenLabs: [],
      curRole: this.$store.getters.roles[0],
      curUserId: this.$store.getters.id,
      pageSize: 8,
      currentPage: 1,
      total: 100,
      direction: 'rtl',
      detailDrawerVisible: false,
      editDrawerVisible: false,
      editDialogVisible: false,
      deleteDialogVisible: false,
      addDialogVisible: false,
      rentDialogVisible: false,
      temp: {
        id: 0,
        // 设备类别
        equipmentName: '',
        // 具体型号
        equipmentType: '',
        // 购买日期
        date: '',
        // 使用者
        user: '',
        // 导师
        mentor: '',
        // 价格
        price: 0,
        // 数量
        amount: 0,
        // 状态: 正常，损坏，送修。。。
        status: '',
        // 报废日期
        scrapDate: ''
      },
      editData: {
        id: 0,
        equipmentName: '',
        equipmentTrueName: '',
        equipmentType: '',
        date: '',
        user: '',
        mentor: '',
        price: 0,
        amount: 0,
        status: '',
        lab: '',
        parameter: '',
        scrapDate: ''
      },
      addData: {
        id: null,
        // 设备类别
        equipmentName: '',
        // 具体型号
        equipmentType: '',
        // 设备名称
        equipmentTrueName: '',
        // 购买日期
        date: '',
        // 使用者
        user: '',
        // 导师
        mentor: '',
        // 实验室
        lab: '',
        // 价格
        price: '',
        // 数量
        amount: '',
        // 状态: 正常，损坏，送修。。。
        status: '',
        // 报废日期
        scrapDate: '',
        parameter: '',
        isScraped: false
      },
      requestData: {
        types: [],
        principals: [],
        mids: [],
        status: [],
        laboratory: []
      },
      allUsers: [],
      uidToName: {},
      uNameToId: {},
      typeIdToName: {},
      typeNameToId: {},
      rentId: 0,
      selectLine: [],
      rentData: {
        user: '',
        equipmentId: '',
        purpose: '',
        borrowDate: '',
        returnDate: ''
      },
      returnData: {
        equipmentId: '',
        returnDate: ''
      },
      returnDialogVisible: false,
      repairDialogVisible: false,
      repairedDialogVisible: false,
      repairData: {
        user: '',
        equipmentId: '',
        reason: '',
        date: ''
      },
      repairedData: {
        user: '',
        equipmentId: '',
        price: '',
        date: ''
      },
      timeLineData: [],
      reverse: true,
      fileId: null,
      fileName: null,
      fileCondition: {
        type: '设备管理模板文件'
      },
      uploadFileButtonVisible: false,
      updateFileButtonVisible: false,
      downloadFileButtonVisible: false,
      addDataUserDisabled: false,
      addFormRules: {
        price: [
          { required: true, message: '价格不能为空' },
          { type: 'number', message: '价格必须为数字值' }
        ],
        amount: [
          { required: true, message: '数量不能为空' },
          { type: 'number', message: '数量必须为数字值' }
        ]
      }
    }
  },
  computed: {
    setMentorType() {
      return mentor => {
        if (mentor === '李长河') {
          return 'primary'
        } else if (mentor === '刘小波') {
          return 'success'
        } else if (mentor === '朱媛') {
          return 'danger'
        } else if (mentor === '曾三友') {
          return 'warning'
        } else {
          return 'info'
        }
      }
    },
    setStatusType() {
      return status => {
        if (status === '空闲') {
          return 'success'
        } else if (status === '在用') {
          return 'danger'
        } else if (status === '送修') {
          return 'info'
        } else {
          return 'warning'
        }
      }
    }
  },
  watch: {
    'addData.equipmentName': {
      handler(newVal) {
        const adminDeviceId = [1, 3, 4, 5, 7]
        if (adminDeviceId.includes(newVal)) {
          this.addDataUserDisabled = true
          this.addData.user = 4
        } else {
          this.addDataUserDisabled = false
        }
      },
      deep: true
    }
  },
  created() {
    this.getAllDataFirst()
  },
  mounted() {
    this.requestPage()
  },
  methods: {
    deleteSelectLine() {
      this.deleteDialogVisible = true
    },
    selectionLineChangeHandle(val) {
      this.selectLine.length = 0
      for (let i = 0; i < val.length; i++) {
        this.selectLine.push(val[i].id)
      }
    },
    handleDownload() {
      this.tableLoading = true
      setTimeout(() => {
        downloadFileCheckByIDs(this.fileId).then(res => {
          this.downloadProgressDialogVisible = true
          downloadFileByIDs(this.fileId, (e) => {
            this.downloadProgress = Math.round(e.loaded / e.total * 100)
          }).then(res => {
            setTimeout(() => {
              this.downloadProgressDialogVisible = false
              this.downloadProgress = 0
            }, 1000)
            const blob = res.data
            const reader = new FileReader()
            reader.readAsDataURL(blob)
            reader.onload = e => {
              // 模拟a标签点击
              const a = document.createElement('a')
              // // 后端设置的文件名称在res.headers的 "content-disposition": "form-data; name=\"attachment\"; filename=\"name.zip\""
              a.download = this.fileName
              a.href = e.target.result
              document.body.appendChild(a)
              a.click()
              document.body.removeChild(a)
            }
            this.tableLoading = false
            return res
          })
            .finally(() => {
              // this.loading = false
            })
        })
      }, 500)
    },
    addEquipment() {
      this.addDialogVisible = true
      this.resetAddData()
    },
    addConfirm() {
      const sendAddData = {}
      sendAddData.id = this.addData.id
      sendAddData.name = this.addData.equipmentTrueName
      sendAddData.model = this.addData.equipmentType
      sendAddData.type = this.addData.equipmentName
      sendAddData.buyDate = this.GMTToStr(this.addData.date)
      sendAddData.parameter = this.addData.parameter
      sendAddData.principal = this.addData.user
      sendAddData.mid = this.addData.mentor
      sendAddData.buyPrice = this.addData.price
      sendAddData.quantity = this.addData.amount
      sendAddData.status = this.addData.status
      sendAddData.scrapDate = this.GMTToStr(this.addData.scrapDate)
      sendAddData.laboratory = this.addData.lab
      addDevice([sendAddData])
      this.$notify({
        title: '',
        message: '创建成功',
        type: 'success'
      })
      this.addDialogVisible = false
    },
    async showDetail(scope) {
      const { data: res } = await deviceTimeLine(scope.row.id)
      this.temp = scope.row
      this.detailDrawerVisible = true
      this.timeLineData.length = 0
      this.timeLineData = res
    },
    editDetail(scope) {
      this.editData.id = scope.row.id
      this.editData.equipmentName = scope.row.equipmentName
      this.editData.equipmentType = scope.row.equipmentType
      this.editData.date = scope.row.date
      this.editData.user = scope.row.user
      this.editData.mentor = scope.row.mentor
      this.editData.price = scope.row.price
      this.editData.amount = scope.row.amount
      this.editData.status = scope.row.status
      this.editData.scrapDate = scope.row.scrapDate
      this.editData.lab = scope.row.lab
      this.editData.equipmentTrueName = scope.row.equipmentTrueName
      this.editData.parameter = scope.row.parameter
      this.editDrawerVisible = true
    },
    editConfirm() {
      const sendEditData = {}
      sendEditData.id = this.editData.id
      sendEditData.name = this.editData.equipmentTrueName
      sendEditData.model = this.editData.equipmentType
      if (typeof this.editData.equipmentName === 'string') {
        sendEditData.type = this.typeNameToId[this.editData.equipmentName]
      } else {
        sendEditData.type = this.editData.equipmentName
      }
      sendEditData.buyDate = this.GMTToStr(this.editData.date)
      sendEditData.parameter = this.editData.parameter
      if (typeof this.editData.user === 'string') {
        sendEditData.principal = this.uNameToId[this.editData.user]
      } else {
        sendEditData.principal = this.editData.user
      }
      if (typeof this.editData.mentor === 'string') {
        sendEditData.mid = this.uNameToId[this.editData.mentor]
      } else {
        sendEditData.mid = this.editData.mentor
      }
      sendEditData.buyPrice = this.editData.price
      sendEditData.quantity = this.editData.amount
      sendEditData.status = this.editData.status
      sendEditData.scrapDate = this.GMTToStr(this.editData.scrapDate)
      sendEditData.laboratory = this.editData.lab
      editDevice(sendEditData)
      this.editDrawerVisible = false
      this.editDialogVisible = false
      setTimeout(() => {
        this.requestPage()
      }, 500)
    },
    rentEquipment(scope) {
      this.rentData.user = this.curUserId
      this.rentData.equipmentId = scope.row.id
      this.resetRentData()
      this.rentDialogVisible = true
      this.rentId = scope.row.id
    },
    rentConfirm() {
      const sentRentData = {}
      sentRentData.uid = this.rentData.user
      sentRentData.did = this.rentData.equipmentId
      sentRentData.purpose = this.rentData.purpose
      sentRentData.leaseDate = this.GMTToStr(this.rentData.borrowDate)
      sentRentData.promiseDate = this.GMTToStr(this.rentData.returnDate)
      rentDevice(sentRentData)
      this.rentDialogVisible = false
    },
    returnEquipment(scope) {
      this.returnData.equipmentId = scope.row.id
      var date = new Date()
      var reDate = date.toLocaleDateString().replace(/\//g, '-')
      this.returnData.returnDate = reDate
      this.returnDialogVisible = true
    },
    returnConfirm() {
      returnDevice(this.returnData.equipmentId, this.returnData.returnDate)
      this.returnDialogVisible = false
    },
    repairRecord(scope) {
      this.repairData.user = this.curUserId
      this.repairData.equipmentId = scope.row.id
      var date = new Date()
      var repairDate = date.toLocaleDateString().replace(/\//g, '-')
      this.repairData.date = repairDate
      this.repairData.reason = ''
      this.repairDialogVisible = true
    },
    repairConfirm() {
      const repair = {}
      repair.id = 0
      repair.did = this.repairData.equipmentId
      repair.reason = this.repairData.reason
      repair.repairDate = this.repairData.date
      repair.repairPrice = 0
      repairDevice([repair])
      setTimeout(() => {
        this.requestPage()
      }, 500)
      this.repairDialogVisible = false
    },
    repairedRecord(scope) {
      this.repairedData.user = this.curUserId
      this.repairedData.equipmentId = scope.row.id
      var date = new Date()
      var repairedDate = date.toLocaleDateString().replace(/\//g, '-')
      this.repairedData.date = repairedDate
      this.repairedDialogVisible = true
    },
    repairedConfirm() {
      const repaired = {}
      repaired.id = null
      repaired.did = this.repairedData.equipmentId
      repaired.reason = null
      repaired.repairDate = null
      repaired.repairPrice = this.repairedData.price
      repairedDevice(repaired)
      setTimeout(() => {
        this.requestPage()
      }, 500)
      this.repairedDialogVisible = false
    },
    deleteEquipment(scope) {
      this.selectLine.length = 0
      this.selectLine.push(scope.row.id)
      this.deleteDialogVisible = true
    },
    deleteConfirm() {
      deleteDevice(this.selectLine)
      this.currentPage = 1
      this.requestPage()

      this.deleteDialogVisible = false
      this.$notify({
        title: '',
        message: '删除成功',
        type: 'success'
      })
    },
    select() {
      this.currentPage = 1
      this.requestPage()
    },
    async getAllUserInfo() {
      const { data: res } = await getAllUsersNoPages()
      this.allUsers = res
      for (const user of res) {
        if (user.roleszh === '管理员') {
          this.uidToName[user.id] = '管理员'
          this.uNameToId['管理员'] = user.id
        } else {
          this.uidToName[user.id] = user.name
          this.uNameToId[user.name] = user.id
        }
      }
    },
    clearFilter() {
      this.chosenEquipmentNames = []
      this.chosenUsers = []
      this.chosenMentors = []
      this.chosenStatues = []
      this.chosenLabs = []
      this.currentPage = 1
      this.requestPage()
    },
    handleClose(done) {
      done()
    },
    handleSizeChange(size) {
      this.pageSize = size
      this.requestPage()
    },
    handleCurrentChange(currentPage) {
      this.currentPage = currentPage
      this.requestPage()
    },
    resetAddData() {
      this.addData.id = null
      // 设备类别
      this.addData.equipmentName = ''
      // 具体型号
      this.addData.equipmentType = ''
      // 设备名称
      this.addData.equipmentTrueName = ''
      // 购买日期
      this.addData.date = ''
      // 使用者
      this.addData.user = ''
      // 导师
      this.addData.mentor = ''
      // 实验室
      this.addData.lab = ''
      // 价格
      this.addData.price = ''
      // 数量
      this.addData.amount = ''
      // 状态: 正常，损坏，送修。。。
      this.addData.status = ''
      // 报废日期
      this.addData.scrapDate = ''
      this.addData.isScraped = false
      this.addData.parameter = ''
    },
    resetRentData() {
      this.rentData.purpose = ''
      this.rentData.borrowDate = ''
      this.rentData.returnDate = ''
    },
    resetReturnData() {
      this.returnData.user = ''
      this.returnData.equipmentId = ''
      this.returnData.returnDate = ''
    },
    async handleFileParse(ev) {
      const file = ev.raw
      if (!file) {
        return 0
      }
      const data = await this.readFile(file)
      const workbook = XLSX.read(data, { type: 'binary' })
      const worksheet = workbook.Sheets[workbook.SheetNames[0]]
      const sheet_json_data = XLSX.utils.sheet_to_json(worksheet)
      const allSendAddData = []
      for (let i = 0; i < sheet_json_data.length; i++) {
        const sendAddData = {}
        sendAddData.id = null
        sendAddData.name = sheet_json_data[i]['设备名称']
        sendAddData.model = sheet_json_data[i]['设备型号']
        sendAddData.type = this.typeNameToId[sheet_json_data[i]['设备类型']]
        sendAddData.buyDate = this.formatDate(sheet_json_data[i]['购买日期'], '-')
        sendAddData.scrapDate = this.formatDate(sheet_json_data[i]['报废日期'], '-')
        sendAddData.parameter = sheet_json_data[i]['设备参数']
        sendAddData.principal = this.uNameToId[sheet_json_data[i]['设备负责人']]
        sendAddData.mid = this.uNameToId[sheet_json_data[i]['所属导师']]
        sendAddData.buyPrice = sheet_json_data[i]['购买价格']
        sendAddData.quantity = sheet_json_data[i]['数量']
        sendAddData.laboratory = sheet_json_data[i]['所属实验室']
        sendAddData.status = null
        allSendAddData.push(sendAddData)
      }
      addDevice(allSendAddData)
      setTimeout(() => {
        this.requestPage()
      }, 500)
    },
    formatDate(numb, format) {
      const time = new Date((numb - 1) * 24 * 3600000 + 1)
      time.setYear(time.getFullYear() - 70)
      const year = time.getFullYear() + ''
      const month = time.getMonth() + 1 + ''
      const date = time.getDate() - 1 + ''
      if (format && format.length === 1) {
        return year + format + month + format + date
      }
      return year + (month < 10 ? '0' + month : month) + (date < 10 ? '0' + date : date)
    },
    handleUploadTemplateExcel(file) {
      const formData = new FormData()
      formData.append('uploadFile', file.raw)
      let fileName = '设备上传模板文件'
      if (file.name.charAt(file.name.length - 1) === 's') {
        fileName = fileName + '.xls'
      } else if (file.name.charAt(file.name.length - 1) === 'x') {
        fileName = fileName + '.xlsx'
      }
      formData.append('fileName', fileName)
      formData.append('type', '设备管理模板文件')
      formData.append('uid', this.$store.state.user.id)
      formData.append('uidzh', this.$store.state.user.name)
      formData.append('uploadTime', this.getMyTime(new Date()))
      formData.append('fileSize', file.size)
      formData.append('note', '')
      uploadFile(formData, (e) => {
        this.uploadProgress = Math.round(e.loaded / e.total * 100)
      }).then(() => {
        setTimeout(() => {
          this.uploadProgressDialogVisible = false
        }, 1000)
        this.$refs.uploadFile.clearFiles()
      })
      setTimeout(() => {
        this.selectByPage()
      }, 500)
    },
    handleUpdateTemplateExcel(file) {
      const formData = new FormData()
      formData.append('uploadFile', file.raw)
      let fileName = '设备上传模板文件'
      if (file.name.charAt(file.name.length - 1) === 's') {
        fileName = fileName + '.xls'
      } else if (file.name.charAt(file.name.length - 1) === 'x') {
        fileName = fileName + '.xlsx'
      }
      formData.append('id', this.fileId)
      formData.append('fileName', fileName)
      formData.append('type', '设备管理模板文件')
      formData.append('uid', this.$store.state.user.id)
      formData.append('uidzh', this.$store.state.user.name)
      formData.append('uploadTime', this.getMyTime(new Date()))
      formData.append('fileSize', file.size)
      // formData.append('note', this.)
      this.uploadProgressDialogVisible = true
      updateFile(formData).then(() => {
        setTimeout(() => {
          this.uploadProgressDialogVisible = false
          this.uploadProgress = 0
        }, 1000)
        this.$refs.updateFile.clearFiles()
      })
    },
    handleDeleteTemplateExcel() {
      deleteFile(this.fileId)
      setTimeout(() => {
        this.selectByPage()
      }, 500)
    },
    async selectByPage() {
      const conditionData = {
        fileCondition: this.fileCondition,
        currentPage: 1,
        pageSize: 1
      }
      getFiles(null, conditionData).then(res => {
        if (res.data.rows.length === 0) {
          // 没有文件，只显示上传按钮
          this.uploadFileButtonVisible = true
          this.updateFileButtonVisible = false
          this.downloadFileButtonVisible = false
        } else {
          // 有文件，显示更新按钮和下载按钮
          this.uploadFileButtonVisible = false
          this.updateFileButtonVisible = true
          this.downloadFileButtonVisible = true
          this.fileId = res.data.rows[0].id
          this.fileName = res.data.rows[0].fileName
        }
      })
    },
    readFile(file) {
      return new Promise(resolve => {
        const reader = new FileReader()
        reader.readAsBinaryString(file)
        reader.onload = ev => {
          resolve(ev.target.result)
        }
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
    async getAllDataFirst() {
      // 获取所有用户id/姓名映射
      await this.getAllUserInfo()
      // 获取所有设备类型id/名称映射
      await this.requestTypes()
      // 获取过滤条件并映射设备、人员名称
      await this.requestFilters()
      // 获取页面信息并映射设备、人员名称
      await this.requestPage()

      await this.selectByPage()
    },
    GMTToStr(time) {
      if (typeof time === 'string') {
        return time
      } else {
        const date = new Date(time)
        const Str = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate()
        return Str
      }
    },
    async requestPage() {
      this.tableData = []
      this.requestData.types = this.chosenEquipmentNames
      this.requestData.mids = this.chosenMentors
      this.requestData.status = this.chosenStatues
      this.requestData.principals = this.chosenUsers
      this.requestData.laboratory = this.chosenLabs
      this.tableData.length = 0
      const { data: rows } = await getPage(this.currentPage, this.pageSize, this.requestData)
      const res = rows.rows
      this.total = rows.totalCount
      for (let i = 0; i < res.length; i++) {
        const temp = {
          id: res[i].id,
          equipmentName: this.typeIdToName[res[i].type],
          equipmentType: res[i].model,
          date: res[i].buyDate,
          user: this.uidToName[res[i].principal],
          mentor: this.uidToName[res[i].mid],
          price: res[i].buyPrice,
          amount: res[i].quantity,
          status: res[i].status,
          scrapDate: res[i].scrapDate,
          equipmentTrueName: res[i].name,
          equipmentParameter: res[i].parameter,
          lab: res[i].laboratory
        }
        this.tableData.push(temp)
      }
    },
    async requestFilters() {
      const { data: res } = await getFilters()
      this.equipmentNames.length = 0
      this.mentors.length = 0
      this.users.length = 0
      this.labs.length = 0
      this.statues.length = 0
      for (let i = 0; i < res['types'].length; i++) {
        const temp = { value: this.typeNameToId[res['types'][i]], label: res['types'][i] }
        this.equipmentNames.push(temp)
      }

      for (let i = 0; i < this.allUsers.length; i++) {
        if (this.allUsers[i].roleszh === '教师') {
          const temp = { value: this.allUsers[i].id, label: this.allUsers[i].name }
          this.mentors.push(temp)
        } else if (this.allUsers[i].roleszh === '管理员') {
          const temp = { value: this.allUsers[i].id, label: '管理员' }
          this.users.push(temp)
        } else if (this.allUsers[i].name !== '该用户已注销') {
          const temp = { value: this.allUsers[i].id, label: this.allUsers[i].name }
          this.users.push(temp)
        }
      }
      for (let i = 0; i < res['laboratory'].length; i++) {
        const temp = { value: res['laboratory'][i], label: res['laboratory'][i] }
        this.labs.push(temp)
      }
      for (let i = 0; i < res['status'].length; i++) {
        const temp = { value: res['status'][i], label: res['status'][i] }
        this.statues.push(temp)
      }
    },
    async requestTypes() {
      const { data: res } = await getTypes()
      for (const type of res) {
        this.typeIdToName[type.id] = type.type
        this.typeNameToId[type.type] = type.id
      }
    }
  }
}
</script>
