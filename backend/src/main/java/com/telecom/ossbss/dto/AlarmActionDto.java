package com.telecom.ossbss.dto;

public class AlarmActionDto {
    private String operatorName = "admin.noc";
    private String notes;

    public String getOperatorName() { return operatorName; }
    public void setOperatorName(String operatorName) { this.operatorName = operatorName; }
    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
