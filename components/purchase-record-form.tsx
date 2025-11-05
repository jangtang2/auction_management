"use client";

import type React from "react";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FileText,
  Package,
  DollarSign,
  Star,
  Cloud,
  StickyNote,
} from "lucide-react";

interface PurchaseRecordFormProps {
  currentUser: string;
}

export function PurchaseRecordForm({ currentUser }: PurchaseRecordFormProps) {
  const [buyer, setBuyer] = useState("");
  const [seaweedTypes, setSeaweedTypes] = useState<string[]>([]);
  const [otherSeaweedType, setOtherSeaweedType] = useState("");
  const [purchaseMethod, setPurchaseMethod] = useState("");
  const [dashboardImage, setDashboardImage] = useState<File | null>(null);
  const [dashboardImagePreview, setDashboardImagePreview] = useState<string>("");
  const [hasDocumentation, setHasDocumentation] = useState(false);
  const [purchaseQuantity, setPurchaseQuantity] = useState("");
  const [unitPrice, setUnitPrice] = useState("");
  const [deliveryDestinations, setDeliveryDestinations] = useState({
    "백사(서천)": "",
    "은파(서천)": "",
    "풍수(강진)": "",
  });
  const [colorQuality, setColorQuality] = useState("medium");
  const [viscosityQuality, setViscosityQuality] = useState("medium");
  const [holesQuality, setHolesQuality] = useState("medium");
  const [transportStartTime, setTransportStartTime] = useState("");
  const [transportEndTime, setTransportEndTime] = useState("");

  // 로그인한 사용자로 구매자 자동 설정
  useEffect(() => {
    setBuyer(currentUser);
  }, [currentUser]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setDashboardImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setDashboardImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setDashboardImage(null);
    setDashboardImagePreview("");
  };

  const toggleSeaweedType = (type: string) => {
    setSeaweedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const updateDeliveryQuantity = (location: string, quantity: string) => {
    setDeliveryDestinations((prev) => ({
      ...prev,
      [location]: quantity,
    }));
  };

  // 총액 계산
  const calculateTotalAmount = () => {
    const quantity = parseFloat(purchaseQuantity) || 0;
    const price = parseFloat(unitPrice) || 0;
    return (quantity * price).toLocaleString();
  };

  // 품질 점수 계산 (상: 3점, 중: 2점, 하: 1점)
  const getQualityScore = (quality: string) => {
    switch (quality) {
      case "high":
        return 3;
      case "medium":
        return 2;
      case "low":
        return 1;
      default:
        return 2;
    }
  };

  // 종합점수 계산
  const calculateTotalScore = () => {
    return (
      getQualityScore(colorQuality) +
      getQualityScore(viscosityQuality) +
      getQualityScore(holesQuality)
    );
  };

  // 종합 등급 계산 (7점 이상: 상, 5점 이상: 중, 4점 이하: 하)
  const getTotalGrade = () => {
    const score = calculateTotalScore();
    if (score >= 7) return "상";
    if (score >= 5) return "중";
    return "하";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission
    console.log("Form submitted");
  };

  const calculateTransportDuration = () => {
    if (!transportStartTime || !transportEndTime) return "";

    const [startHour, startMinute] = transportStartTime.split(":").map(Number);
    const [endHour, endMinute] = transportEndTime.split(":").map(Number);

    const startTotalMinutes = startHour * 60 + startMinute;
    const endTotalMinutes = endHour * 60 + endMinute;

    let diffMinutes = endTotalMinutes - startTotalMinutes;

    // Handle case where end time is next day
    if (diffMinutes < 0) {
      diffMinutes += 24 * 60;
    }

    const hours = Math.floor(diffMinutes / 60);
    const minutes = diffMinutes % 60;

    if (minutes === 0) {
      return `${hours}시간`;
    }
    return `${hours}시간 ${minutes}분`;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Dashboard Screenshot Upload */}
      <Card className="border-border shadow-sm">
        <CardHeader className="bg-muted/30">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold text-card-foreground">
            <FileText className="h-5 w-5 text-secondary" />
            대시보드 촬영본
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="flex items-center justify-center w-full">
              <label
                htmlFor="dashboard-upload"
                className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 border-gray-300"
              >
                {dashboardImagePreview ? (
                  <div className="relative w-full h-full p-4">
                    <img
                      src={dashboardImagePreview}
                      alt="대시보드 미리보기"
                      className="w-full h-full object-contain"
                    />
                    <Button
                      type="button"
                      onClick={removeImage}
                      variant="destructive"
                      size="sm"
                      className="absolute top-6 right-6"
                    >
                      삭제
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <svg
                      className="w-10 h-10 mb-3 text-gray-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                      />
                    </svg>
                    <p className="mb-2 text-sm text-gray-500">
                      <span className="font-semibold">클릭하여 업로드</span> 또는 드래그 앤 드롭
                    </p>
                    <p className="text-xs text-gray-500">PNG, JPG (최대 10MB)</p>
                  </div>
                )}
                <input
                  id="dashboard-upload"
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleImageUpload}
                />
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Basic Information */}
      <Card className="border-border shadow-sm">
        <CardHeader className="bg-muted/30">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold text-card-foreground">
            <FileText className="h-5 w-5 text-secondary" />
            기본 정보
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label
                htmlFor="purchase-date"
                className="text-sm font-medium text-foreground"
              >
                구매일자
              </Label>
              <Input
                id="purchase-date"
                type="date"
                className="bg-background"
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-foreground">
                구매자
              </Label>
              <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-md">
                <span className="text-sm font-semibold text-blue-900">
                  {buyer}
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="broker"
                className="text-sm font-medium text-foreground"
              >
                중개인
              </Label>
              <Input
                id="broker"
                placeholder="중개인명을 입력하세요"
                className="bg-background"
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="purchase-location"
                className="text-sm font-medium text-foreground"
              >
                구매장소
              </Label>
              <Input
                id="purchase-location"
                placeholder="구매장소를 입력하세요"
                className="bg-background"
                required
              />
            </div>
            <div className="space-y-3 sm:col-span-2">
              <Label className="text-sm font-medium text-foreground">
                물김 종류
              </Label>
              <div className="space-y-3">
                <div className="flex flex-wrap gap-4">
                  {["재래", "파래", "곱창", "돌김", "기타"].map((type) => (
                    <div key={type} className="flex items-center space-x-2">
                      <Checkbox
                        id={`seaweed-${type}`}
                        checked={seaweedTypes.includes(type)}
                        onCheckedChange={() => toggleSeaweedType(type)}
                      />
                      <Label
                        htmlFor={`seaweed-${type}`}
                        className="text-sm font-normal text-foreground cursor-pointer"
                      >
                        {type}
                      </Label>
                    </div>
                  ))}
                </div>
                {seaweedTypes.includes("기타") && (
                  <div className="ml-6">
                    <Input
                      placeholder="기타 물김 종류를 입력하세요"
                      value={otherSeaweedType}
                      onChange={(e) => setOtherSeaweedType(e.target.value)}
                      className="max-w-xs bg-background"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Purchase Information */}
      <Card className="border-border shadow-sm">
        <CardHeader className="bg-muted/30">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold text-card-foreground">
            <Package className="h-5 w-5 text-secondary" />
            매입 정보
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-3 sm:col-span-2">
              <Label className="text-sm font-medium text-foreground">
                구매방식
              </Label>
              <RadioGroup value={purchaseMethod} onValueChange={setPurchaseMethod}>
                <div className="flex flex-wrap gap-4">
                  {["경매", "계약재배", "사매"].map((method) => (
                    <div key={method} className="flex items-center space-x-2">
                      <RadioGroupItem value={method} id={`method-${method}`} />
                      <Label
                        htmlFor={`method-${method}`}
                        className="text-sm font-normal text-foreground cursor-pointer"
                      >
                        {method}
                      </Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="producer"
                className="text-sm font-medium text-foreground"
              >
                생산자명
              </Label>
              <Input
                id="producer"
                placeholder="생산자명을 입력하세요"
                className="bg-background"
                required
              />
            </div>
            <div className="space-y-3">
              <Label className="text-sm font-medium text-foreground">
                증빙문서 여부
              </Label>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="documentation"
                  checked={hasDocumentation}
                  onCheckedChange={(checked) =>
                    setHasDocumentation(checked as boolean)
                  }
                />
                <Label
                  htmlFor="documentation"
                  className="text-sm font-normal text-foreground cursor-pointer"
                >
                  증빙문서 있음
                </Label>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quantity and Price Information */}
      <Card className="border-border shadow-sm">
        <CardHeader className="bg-muted/30">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold text-card-foreground">
            <DollarSign className="h-5 w-5 text-secondary" />
            물량/가격 정보
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="space-y-2">
              <Label
                htmlFor="quantity"
                className="text-sm font-medium text-foreground"
              >
                구매수량 (망)
              </Label>
              <Input
                id="quantity"
                type="number"
                placeholder="0"
                value={purchaseQuantity}
                onChange={(e) => setPurchaseQuantity(e.target.value)}
                className="bg-background"
                required
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="weight-per-net"
                className="text-sm font-medium text-foreground"
              >
                1망당 무게 (kg)
              </Label>
              <Input
                id="weight-per-net"
                type="number"
                step="0.1"
                placeholder="0.0"
                className="bg-background"
                required
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="unit-price"
                className="text-sm font-medium text-foreground"
              >
                단가 (원)
              </Label>
              <Input
                id="unit-price"
                type="number"
                placeholder="0"
                value={unitPrice}
                onChange={(e) => setUnitPrice(e.target.value)}
                className="bg-background"
                required
              />
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="total-amount"
                className="text-sm font-medium text-foreground"
              >
                총액 (원)
              </Label>
              <div className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-md">
                <span className="text-sm font-semibold text-gray-900">
                  {calculateTotalAmount()} 원
                </span>
              </div>
            </div>
            <div className="space-y-4 sm:col-span-2">
              <Label className="text-sm font-medium text-foreground">
                납품처 및 수량
              </Label>
              <div className="space-y-3">
                {Object.entries(deliveryDestinations).map(([location, quantity]) => (
                  <div key={location} className="flex gap-3 items-center">
                    <div className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-md">
                      <span className="text-sm font-medium text-gray-700">{location}</span>
                    </div>
                    <Input
                      placeholder="수량 (망)"
                      type="number"
                      value={quantity}
                      onChange={(e) => updateDeliveryQuantity(location, e.target.value)}
                      className="w-40 bg-background"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quality Evaluation */}
      <Card className="border-border shadow-sm">
        <CardHeader className="bg-muted/30">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold text-card-foreground">
            <Star className="h-5 w-5 text-secondary" />
            품질평가 정보
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-6">
            <div className="space-y-3">
              <Label className="text-sm font-medium text-foreground">
                색상
              </Label>
              <RadioGroup value={colorQuality} onValueChange={setColorQuality} className="flex gap-6">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="high" id="color-high" />
                  <Label
                    htmlFor="color-high"
                    className="text-sm font-normal text-foreground cursor-pointer"
                  >
                    상 (3점)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="medium" id="color-medium" />
                  <Label
                    htmlFor="color-medium"
                    className="text-sm font-normal text-foreground cursor-pointer"
                  >
                    중 (2점)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="low" id="color-low" />
                  <Label
                    htmlFor="color-low"
                    className="text-sm font-normal text-foreground cursor-pointer"
                  >
                    하 (1점)
                  </Label>
                </div>
              </RadioGroup>
            </div>
            <div className="space-y-3">
              <Label className="text-sm font-medium text-foreground">
                점도
              </Label>
              <RadioGroup value={viscosityQuality} onValueChange={setViscosityQuality} className="flex gap-6">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="high" id="viscosity-high" />
                  <Label
                    htmlFor="viscosity-high"
                    className="text-sm font-normal text-foreground cursor-pointer"
                  >
                    상 (3점)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="medium" id="viscosity-medium" />
                  <Label
                    htmlFor="viscosity-medium"
                    className="text-sm font-normal text-foreground cursor-pointer"
                  >
                    중 (2점)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="low" id="viscosity-low" />
                  <Label
                    htmlFor="viscosity-low"
                    className="text-sm font-normal text-foreground cursor-pointer"
                  >
                    하 (1점)
                  </Label>
                </div>
              </RadioGroup>
            </div>
            <div className="space-y-3">
              <Label className="text-sm font-medium text-foreground">
                구멍기
              </Label>
              <RadioGroup value={holesQuality} onValueChange={setHolesQuality} className="flex gap-6">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="high" id="holes-high" />
                  <Label
                    htmlFor="holes-high"
                    className="text-sm font-normal text-foreground cursor-pointer"
                  >
                    상 (3점)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="medium" id="holes-medium" />
                  <Label
                    htmlFor="holes-medium"
                    className="text-sm font-normal text-foreground cursor-pointer"
                  >
                    중 (2점)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="low" id="holes-low" />
                  <Label
                    htmlFor="holes-low"
                    className="text-sm font-normal text-foreground cursor-pointer"
                  >
                    하 (1점)
                  </Label>
                </div>
              </RadioGroup>
            </div>

            {/* 종합점수 */}
            <div className="space-y-3 pt-4 border-t border-gray-200">
              <Label className="text-sm font-medium text-foreground">
                종합점수
              </Label>
              <div className="flex items-center gap-3">
                <div className="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-md">
                  <span className="text-xs text-gray-500">
                    색상({getQualityScore(colorQuality)}) + 점도({getQualityScore(viscosityQuality)}) + 구멍기({getQualityScore(holesQuality)}) =
                  </span>
                  <span className="ml-2 text-sm font-semibold text-gray-900">
                    {calculateTotalScore()}점 / 9점
                  </span>
                </div>
                <div className="px-4 py-2 bg-gray-50 border-2 border-gray-300 rounded-md min-w-[80px] text-center">
                  <div className="text-xs text-gray-500 mb-1">등급</div>
                  <div className="text-xl font-bold text-gray-900">
                    {getTotalGrade()}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="quality-notes"
                className="text-sm font-medium text-foreground"
              >
                기타 의견
              </Label>
              <Textarea
                id="quality-notes"
                placeholder="품질에 대한 추가 의견을 입력하세요"
                className="min-h-24 bg-background resize-none"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Environment Information */}
      <Card className="border-border shadow-sm">
        <CardHeader className="bg-muted/30">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold text-card-foreground">
            <Cloud className="h-5 w-5 text-secondary" />
            환경 정보
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="grid gap-6 sm:grid-cols-3">
            <div className="space-y-2">
              <Label
                htmlFor="weather"
                className="text-sm font-medium text-foreground"
              >
                날씨
              </Label>
              <Select>
                <SelectTrigger id="weather" className="bg-background">
                  <SelectValue placeholder="날씨 선택" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sunny">맑음</SelectItem>
                  <SelectItem value="cloudy">흐림</SelectItem>
                  <SelectItem value="rainy">비</SelectItem>
                  <SelectItem value="snowy">눈</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label
                htmlFor="max-temp"
                className="text-sm font-medium text-foreground"
              >
                최고기온 (°C)
              </Label>
              <Input
                id="max-temp"
                type="number"
                placeholder="0"
                className="bg-background"
              />
            </div>
            <div className="space-y-2 sm:col-span-3">
              <Label className="text-sm font-medium text-foreground">
                보관/운송 소요시간
              </Label>
              <div className="grid gap-4 sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
                <div className="space-y-2">
                  <Label
                    htmlFor="transport-start"
                    className="text-xs text-muted-foreground"
                  >
                    시작 시간
                  </Label>
                  <Input
                    id="transport-start"
                    type="time"
                    value={transportStartTime}
                    onChange={(e) => setTransportStartTime(e.target.value)}
                    className="bg-background"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <span className="text-muted-foreground">→</span>
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="transport-end"
                    className="text-xs text-muted-foreground"
                  >
                    종료 시간
                  </Label>
                  <Input
                    id="transport-end"
                    type="time"
                    value={transportEndTime}
                    onChange={(e) => setTransportEndTime(e.target.value)}
                    className="bg-background"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <span className="text-muted-foreground">=</span>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">
                    소요시간
                  </Label>
                  <div className="flex h-10 items-center rounded-md border border-input bg-muted/50 px-3 text-sm font-medium text-foreground">
                    {calculateTransportDuration() || "—"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notes */}
      <Card className="border-border shadow-sm">
        <CardHeader className="bg-muted/30">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold text-card-foreground">
            <StickyNote className="h-5 w-5 text-secondary" />
            비고
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <div className="space-y-2">
            <Label
              htmlFor="notes"
              className="text-sm font-medium text-foreground"
            >
              비고사항
            </Label>
            <Textarea
              id="notes"
              placeholder="추가 정보나 특이사항을 입력하세요"
              className="min-h-32 bg-background resize-none"
            />
          </div>
        </CardContent>
      </Card>

      {/* Submit Button */}
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" size="lg">
          취소
        </Button>
        <Button
          type="submit"
          size="lg"
          className="bg-primary text-primary-foreground hover:bg-primary/90"
        >
          저장하기
        </Button>
      </div>
    </form>
  );
}
