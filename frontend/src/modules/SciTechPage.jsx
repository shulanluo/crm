import React, { useState, useEffect } from "react";

export const SciTechPage = ({ onNavigateToDetail }) => {
  const [enterprises, setEnterprises] = useState([]);
  const [filteredEnterprises, setFilteredEnterprises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterExpanded, setFilterExpanded] = useState(true);
  
  // 筛选条件状态
  const [filters, setFilters] = useState({
    region: "",
    strategicIndustry: "",
    enterpriseType: "",
    enterpriseScale: "",
    financingHistory: [],
    latestFinancingRound: "",
    rankings: [],
    techQualificationInclude: "",
    techQualificationExclude: "",
    validTechQualificationCount: "",
    techAchievements: [],
    achievementCommercialization: [],
    industryRanking: "",
    techStrengthRange: "",
    newInventors: false,
    talentAwards: ""
  });

  // 加载数据
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/marketing/sciTech");
        const json = await res.json();
        const enterprisesData = json.enterprises || [];
        setEnterprises(enterprisesData);
        // 初始加载时，如果没有筛选条件，显示所有企业
        setFilteredEnterprises(enterprisesData);
      } catch (e) {
        console.error("加载科创企业数据失败", e);
        setEnterprises([]);
        setFilteredEnterprises([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // 筛选逻辑
  useEffect(() => {
    let filtered = [...enterprises];
    
    // 应用所有筛选条件
    if (filters.region) {
      filtered = filtered.filter(e => e.region === filters.region);
    }
    if (filters.strategicIndustry) {
      filtered = filtered.filter(e => e.strategicIndustry === filters.strategicIndustry);
    }
    if (filters.enterpriseType) {
      filtered = filtered.filter(e => e.enterpriseType === filters.enterpriseType);
    }
    if (filters.enterpriseScale) {
      filtered = filtered.filter(e => e.enterpriseScale === filters.enterpriseScale);
    }
    if (filters.latestFinancingRound) {
      filtered = filtered.filter(e => e.latestFinancingRound === filters.latestFinancingRound);
    }
    if (filters.techQualificationInclude) {
      filtered = filtered.filter(e => 
        (e.techQualifications || []).includes(filters.techQualificationInclude)
      );
    }
    if (filters.techQualificationExclude) {
      filtered = filtered.filter(e => 
        !(e.techQualifications || []).includes(filters.techQualificationExclude)
      );
    }
    if (filters.validTechQualificationCount) {
      filtered = filtered.filter(e => 
        (e.techQualifications || []).length >= parseInt(filters.validTechQualificationCount)
      );
    }
    if (filters.industryRanking) {
      filtered = filtered.filter(e => e.industryRanking === filters.industryRanking);
    }
    if (filters.techStrengthRange) {
      const [min, max] = filters.techStrengthRange.split('~').map(Number);
      filtered = filtered.filter(e => {
        const score = e.techStrengthScore || 0;
        return score >= min && score <= max;
      });
    }
    if (filters.newInventors) {
      filtered = filtered.filter(e => e.hasNewInventors === true);
    }
    if (filters.talentAwards) {
      filtered = filtered.filter(e => 
        (e.talentAwards || []).includes(filters.talentAwards)
      );
    }
    
    // 复选框筛选
    if (filters.financingHistory.includes("hasFinancing")) {
      filtered = filtered.filter(e => e.hasFinancing === true);
    }
    if (filters.financingHistory.includes("recentFinancing")) {
      filtered = filtered.filter(e => e.hasRecentFinancing === true);
    }
    if (filters.rankings.includes("global500")) {
      filtered = filtered.filter(e => e.isGlobal500 === true);
    }
    if (filters.rankings.includes("china500")) {
      filtered = filtered.filter(e => e.isChina500 === true);
    }
    
    // 科技成果筛选
    if (filters.techAchievements.includes("hasPatents")) {
      filtered = filtered.filter(e => e.hasPatents === true);
    }
    if (filters.techAchievements.includes("hasInventionPatents")) {
      filtered = filtered.filter(e => e.hasInventionPatents === true);
    }
    if (filters.techAchievements.includes("hasCollaborationPatents")) {
      filtered = filtered.filter(e => e.hasCollaborationPatents === true);
    }
    if (filters.techAchievements.includes("recentPatentApplications")) {
      filtered = filtered.filter(e => e.hasRecentPatentApplications === true);
    }
    if (filters.techAchievements.includes("hasPatentIntensiveProducts")) {
      filtered = filtered.filter(e => e.hasPatentIntensiveProducts === true);
    }
    if (filters.techAchievements.includes("recentPatentGrants")) {
      filtered = filtered.filter(e => e.hasRecentPatentGrants === true);
    }
    
    // 成果转化筛选
    if (filters.achievementCommercialization.includes("hasHighValuePatents")) {
      filtered = filtered.filter(e => e.hasHighValuePatents === true);
    }
    if (filters.achievementCommercialization.includes("hasPatentLicensing")) {
      filtered = filtered.filter(e => e.hasPatentLicensing === true);
    }
    if (filters.achievementCommercialization.includes("hasMillionValuePatents")) {
      filtered = filtered.filter(e => e.hasMillionValuePatents === true);
    }
    if (filters.achievementCommercialization.includes("hasPledgedPatents")) {
      filtered = filtered.filter(e => e.hasPledgedPatents === true);
    }
    if (filters.achievementCommercialization.includes("hasPledgedPatentsBefore")) {
      filtered = filtered.filter(e => e.hasPledgedPatentsBefore === true);
    }
    
    // 排序：非我行客户排在前面，我行客户排在后面
    filtered.sort((a, b) => {
      // 非我行客户（isInHouse === false）排在前面，返回 -1
      // 我行客户（isInHouse === true）排在后面，返回 1
      if (a.isInHouse === false && b.isInHouse === true) return -1;
      if (a.isInHouse === true && b.isInHouse === false) return 1;
      return 0;
    });
    
    setFilteredEnterprises(filtered);
  }, [filters, enterprises]);

  // 更新筛选条件
  const updateFilter = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  // 切换复选框数组
  const toggleArrayFilter = (key, value) => {
    setFilters(prev => {
      const arr = prev[key] || [];
      const newArr = arr.includes(value)
        ? arr.filter(v => v !== value)
        : [...arr, value];
      return { ...prev, [key]: newArr };
    });
  };

  // 重置筛选
  const resetFilters = () => {
    setFilters({
      region: "",
      strategicIndustry: "",
      enterpriseType: "",
      enterpriseScale: "",
      financingHistory: [],
      latestFinancingRound: "",
      rankings: [],
      techQualificationInclude: "",
      techQualificationExclude: "",
      validTechQualificationCount: "",
      techAchievements: [],
      achievementCommercialization: [],
      industryRanking: "",
      techStrengthRange: "",
      newInventors: false,
      talentAwards: ""
    });
  };

  if (loading) {
    return (
      <div className="card" style={{ padding: "40px", textAlign: "center" }}>
        正在加载科创企业数据...
      </div>
    );
  }

  return (
    <div className="page" id="sci-tech-page">
      <div className="sci-tech-layout">
        {/* 筛选栏 */}
        <div className="card sci-tech-filter-card">
          <div 
            className="sci-tech-filter-header"
            onClick={() => setFilterExpanded(!filterExpanded)}
          >
            <h3>筛选条件</h3>
            <span className="filter-toggle-icon">
              {filterExpanded ? "▼" : "▶"}
            </span>
          </div>
          
          {filterExpanded && (
            <div className="sci-tech-filter-content">
              {/* 所属区域 */}
              <div className="filter-row">
                <label className="filter-label">所属区域</label>
                <select
                  className="filter-select"
                  value={filters.region}
                  onChange={(e) => updateFilter("region", e.target.value)}
                >
                  <option value="">请选择</option>
                  <option value="北京">北京</option>
                  <option value="上海">上海</option>
                  <option value="广东">广东</option>
                  <option value="江苏">江苏</option>
                  <option value="浙江">浙江</option>
                </select>
              </div>

              {/* 战略性新兴产业 */}
              <div className="filter-row">
                <label className="filter-label">战略性新兴产业</label>
                <select
                  className="filter-select"
                  value={filters.strategicIndustry}
                  onChange={(e) => updateFilter("strategicIndustry", e.target.value)}
                >
                  <option value="">请选择</option>
                  <option value="新一代信息技术">新一代信息技术</option>
                  <option value="高端装备制造">高端装备制造</option>
                  <option value="新材料">新材料</option>
                  <option value="生物医药">生物医药</option>
                  <option value="新能源">新能源</option>
                </select>
              </div>

              {/* 企业基本信息 */}
              <div className="filter-section">
                <div className="filter-row">
                  <label className="filter-label">企业类型:</label>
                  <select
                    className="filter-select"
                    value={filters.enterpriseType}
                    onChange={(e) => updateFilter("enterpriseType", e.target.value)}
                  >
                    <option value="">请选择</option>
                    <option value="有限责任公司">有限责任公司</option>
                    <option value="股份有限公司">股份有限公司</option>
                    <option value="国有企业">国有企业</option>
                    <option value="民营企业">民营企业</option>
                  </select>
                </div>
                <div className="filter-row">
                  <label className="filter-label">企业规模:</label>
                  <select
                    className="filter-select"
                    value={filters.enterpriseScale}
                    onChange={(e) => updateFilter("enterpriseScale", e.target.value)}
                  >
                    <option value="">请选择</option>
                    <option value="大型企业">大型企业</option>
                    <option value="中型企业">中型企业</option>
                    <option value="小型企业">小型企业</option>
                    <option value="微型企业">微型企业</option>
                  </select>
                </div>
              </div>

              {/* 融资信息 */}
              <div className="filter-section">
                <div className="filter-row">
                  <label className="filter-label">融资历史:</label>
                  <div className="filter-checkbox-group">
                    <label className="filter-checkbox">
                      <input
                        type="checkbox"
                        checked={filters.financingHistory.includes("hasFinancing")}
                        onChange={() => toggleArrayFilter("financingHistory", "hasFinancing")}
                      />
                      <span>曾获得融资</span>
                    </label>
                    <label className="filter-checkbox">
                      <input
                        type="checkbox"
                        checked={filters.financingHistory.includes("recentFinancing")}
                        onChange={() => toggleArrayFilter("financingHistory", "recentFinancing")}
                      />
                      <span>近3年有融资记录</span>
                    </label>
                  </div>
                </div>
                <div className="filter-row">
                  <label className="filter-label">最新一轮融资轮次:</label>
                  <select
                    className="filter-select"
                    value={filters.latestFinancingRound}
                    onChange={(e) => updateFilter("latestFinancingRound", e.target.value)}
                  >
                    <option value="">请选择</option>
                    <option value="种子轮">种子轮</option>
                    <option value="天使轮">天使轮</option>
                    <option value="A轮">A轮</option>
                    <option value="B轮">B轮</option>
                    <option value="C轮">C轮</option>
                    <option value="D轮及以上">D轮及以上</option>
                  </select>
                </div>
              </div>

              {/* 企业榜单 */}
              <div className="filter-row">
                <label className="filter-label">企业榜单:</label>
                <div className="filter-checkbox-group">
                  <label className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={filters.rankings.includes("global500")}
                      onChange={() => toggleArrayFilter("rankings", "global500")}
                    />
                    <span>世界500强</span>
                  </label>
                  <label className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={filters.rankings.includes("china500")}
                      onChange={() => toggleArrayFilter("rankings", "china500")}
                    />
                    <span>中国500强</span>
                  </label>
                </div>
              </div>

              {/* 科技资质 */}
              <div className="filter-section">
                <div className="filter-row">
                  <label className="filter-label">科技资质包含:</label>
                  <select
                    className="filter-select"
                    value={filters.techQualificationInclude}
                    onChange={(e) => updateFilter("techQualificationInclude", e.target.value)}
                  >
                    <option value="">请选择</option>
                    <option value="高新技术企业">高新技术企业</option>
                    <option value="科技型中小企业">科技型中小企业</option>
                    <option value="专精特新企业">专精特新企业</option>
                  </select>
                </div>
                <div className="filter-row">
                  <label className="filter-label">科技资质不包含:</label>
                  <select
                    className="filter-select"
                    value={filters.techQualificationExclude}
                    onChange={(e) => updateFilter("techQualificationExclude", e.target.value)}
                  >
                    <option value="">请选择</option>
                    <option value="高新技术企业">高新技术企业</option>
                    <option value="科技型中小企业">科技型中小企业</option>
                    <option value="专精特新企业">专精特新企业</option>
                  </select>
                </div>
                <div className="filter-row">
                  <label className="filter-label">有效科技资质数量:</label>
                  <select
                    className="filter-select"
                    value={filters.validTechQualificationCount}
                    onChange={(e) => updateFilter("validTechQualificationCount", e.target.value)}
                  >
                    <option value="">请选择</option>
                    <option value="1">1个及以上</option>
                    <option value="2">2个及以上</option>
                    <option value="3">3个及以上</option>
                  </select>
                </div>
              </div>

              {/* 科技成果 */}
              <div className="filter-row">
                <label className="filter-label">科技成果:</label>
                {/* 科技成果选项改为一行展示，使用横向布局容器 */}
                <div className="filter-checkbox-group">
                  <label className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={filters.techAchievements.includes("hasPatents")}
                      onChange={() => toggleArrayFilter("techAchievements", "hasPatents")}
                    />
                    <span>拥有有效专利</span>
                  </label>
                  <label className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={filters.techAchievements.includes("hasInventionPatents")}
                      onChange={() => toggleArrayFilter("techAchievements", "hasInventionPatents")}
                    />
                    <span>拥有有效发明专利</span>
                  </label>
                  <label className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={filters.techAchievements.includes("hasCollaborationPatents")}
                      onChange={() => toggleArrayFilter("techAchievements", "hasCollaborationPatents")}
                    />
                    <span>拥有有效产学研共建专利</span>
                  </label>
                  <label className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={filters.techAchievements.includes("recentPatentApplications")}
                      onChange={() => toggleArrayFilter("techAchievements", "recentPatentApplications")}
                    />
                    <span>近3年有专利申请</span>
                  </label>
                  <label className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={filters.techAchievements.includes("hasPatentIntensiveProducts")}
                      onChange={() => toggleArrayFilter("techAchievements", "hasPatentIntensiveProducts")}
                    />
                    <span>拥有专利密集型产品</span>
                  </label>
                </div>
              </div>

              {/* 成果转化 */}
              <div className="filter-row">
                <label className="filter-label">成果转化:</label>
                <div className="filter-checkbox-group">
                  <label className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={filters.achievementCommercialization.includes("hasHighValuePatents")}
                      onChange={() => toggleArrayFilter("achievementCommercialization", "hasHighValuePatents")}
                    />
                    <span>有高价值专利</span>
                  </label>
                  <label className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={filters.achievementCommercialization.includes("hasPatentLicensing")}
                      onChange={() => toggleArrayFilter("achievementCommercialization", "hasPatentLicensing")}
                    />
                    <span>有专利许可行为</span>
                  </label>
                  <label className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={filters.achievementCommercialization.includes("hasMillionValuePatents")}
                      onChange={() => toggleArrayFilter("achievementCommercialization", "hasMillionValuePatents")}
                    />
                    <span>有估值超百万有效专利</span>
                  </label>
                  <label className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={filters.achievementCommercialization.includes("hasPledgedPatents")}
                      onChange={() => toggleArrayFilter("achievementCommercialization", "hasPledgedPatents")}
                    />
                    <span>拥有质押中专利</span>
                  </label>
                  <label className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={filters.achievementCommercialization.includes("hasPledgedPatentsBefore")}
                      onChange={() => toggleArrayFilter("achievementCommercialization", "hasPledgedPatentsBefore")}
                    />
                    <span>拥有质押过专利</span>
                  </label>
                </div>
              </div>

              {/* 产业排名 */}
              <div className="filter-row">
                <label className="filter-label">产业排名:</label>
                <div className="filter-radio-group">
                  <label className="filter-radio">
                    <input
                      type="radio"
                      name="industryRanking"
                      value="nationalTop50"
                      checked={filters.industryRanking === "nationalTop50"}
                      onChange={(e) => updateFilter("industryRanking", e.target.value)}
                    />
                    <span>同行业Top50%</span>
                  </label>
                  <label className="filter-radio">
                    <input
                      type="radio"
                      name="industryRanking"
                      value="provincialTop50"
                      checked={filters.industryRanking === "provincialTop50"}
                      onChange={(e) => updateFilter("industryRanking", e.target.value)}
                    />
                    <span>同省同产业Top50%</span>
                  </label>
                </div>
              </div>

              {/* 科技力评分区间 */}
              <div className="filter-row">
                <label className="filter-label">科技力评分区间:</label>
                <div className="filter-radio-group">
                  <label className="filter-radio">
                    <input
                      type="radio"
                      name="techStrengthRange"
                      value="41~60"
                      checked={filters.techStrengthRange === "41~60"}
                      onChange={(e) => updateFilter("techStrengthRange", e.target.value)}
                    />
                    <span>41~60分</span>
                  </label>
                  <label className="filter-radio">
                    <input
                      type="radio"
                      name="techStrengthRange"
                      value="61~80"
                      checked={filters.techStrengthRange === "61~80"}
                      onChange={(e) => updateFilter("techStrengthRange", e.target.value)}
                    />
                    <span>61~80分</span>
                  </label>
                  <label className="filter-radio">
                    <input
                      type="radio"
                      name="techStrengthRange"
                      value="81~100"
                      checked={filters.techStrengthRange === "81~100"}
                      onChange={(e) => updateFilter("techStrengthRange", e.target.value)}
                    />
                    <span>81~100分</span>
                  </label>
                </div>
              </div>

              {/* 企业人才 */}
              <div className="filter-section">
                <div className="filter-row">
                  <label className="filter-label">近2年有新增发明人:</label>
                  <label className="filter-checkbox">
                    <input
                      type="checkbox"
                      checked={filters.newInventors}
                      onChange={(e) => updateFilter("newInventors", e.target.checked)}
                    />
                  </label>
                </div>
                <div className="filter-row">
                  <label className="filter-label">人才关键奖项:</label>
                  <select
                    className="filter-select"
                    value={filters.talentAwards}
                    onChange={(e) => updateFilter("talentAwards", e.target.value)}
                  >
                    <option value="">请选择</option>
                    <option value="国家科技进步奖">国家科技进步奖</option>
                    <option value="省部级科技奖">省部级科技奖</option>
                    <option value="行业技术奖">行业技术奖</option>
                  </select>
                </div>
              </div>

              {/* 操作按钮 */}
              <div className="filter-actions">
                <button className="primary-button" onClick={resetFilters}>
                  重置
                </button>
                <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "8px" }}>
                  已筛选出 {filteredEnterprises.length} 家企业
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 查询结果 */}
        <div className="card" style={{ flex: 1, overflow: "auto" }}>
          <div className="card-header">
            <h3>查询结果</h3>
          </div>
          {filteredEnterprises.length === 0 ? (
            <div
              className="right-empty-text"
              style={{ padding: "40px 0", textAlign: "center" }}
            >
              暂无匹配的科创企业
            </div>
          ) : (
            <div className="list">
              {filteredEnterprises.map((enterprise) => (
                <div
                  key={enterprise.id}
                  className="list-item"
                  onClick={() => onNavigateToDetail && onNavigateToDetail(enterprise.id)}
                  style={{ cursor: "pointer" }}
                >
                  <div>
                    <div className="list-title">{enterprise.name}</div>
                    <div className="list-subtitle">
                      {enterprise.stage} · {enterprise.need}
                      {enterprise.isInHouse && enterprise.depositBalance && (
                        <> · 存款余额 {enterprise.depositBalance}</>
                      )}
                      {enterprise.isInHouse && enterprise.creditLimit && (
                        <> · 授信额度 {enterprise.creditLimit}</>
                      )}
                    </div>
                    <div style={{ marginTop: "6px", display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      <span
                        className={`tag ${
                          enterprise.isInHouse ? "tag-primary" : "tag-info"
                        }`}
                      >
                        {enterprise.isInHouse ? "我行客户" : "非我行客户"}
                      </span>
                      {(enterprise.tags || []).map((tag) => (
                        <span key={tag} className="tag tag-info">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
