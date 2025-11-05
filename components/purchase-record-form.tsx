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
  const [purchaseMethods, setPurchaseMethods] = useState<string[]>([]);
  const [hasDocumentation, setHasDocumentation] = useState(false);
  const [deliveryDestinations, setDeliveryDestinations] = useState<
    Array<{ name: string; quantity: string }>
  >([{ name: "", quantity: "" }]);
  const [transportStartTime, setTransportStartTime] = useState("");
  const [transportEndTime, setTransportEndTime] = useState("");

  // 로그인한 사용자로 구매자 자동 설정
  useEffect(() => {
    setBuyer(currentUser);
  }, [currentUser]);

  const toggleSeaweedType = (type: string) => {
    setSeaweedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const togglePurchaseMethod = (method: string) => {
    setPurchaseMethods((prev) =>
      prev.includes(method)
        ? prev.filter((m) => m !== method)
        : [...prev, method]
    );
  };

  const addDeliveryDestination = () => {
    setDeliveryDestinations([
      ...deliveryDestinations,
      { name: "", quantity: "" },
    ]);
  };

  const removeDeliveryDestination = (index: number) => {
    setDeliveryDestinations(deliveryDestinations.filter((_, i) => i !== index));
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
              <div className="flex flex-wrap gap-4">
                {["직접구매", "위탁구매", "경매", "계약재배"].map((method) => (
                  <div key={method} className="flex items-center space-x-2">
                    <Checkbox
                      id={`method-${method}`}
                      checked={purchaseMethods.includes(method)}
                      onCheckedChange={() => togglePurchaseMethod(method)}
                    />
                    <Label
                      htmlFor={`method-${method}`}
                      className="text-sm font-normal text-foreground cursor-pointer"
                    >
                      {method}
                    </Label>
                  </div>
                ))}
              </div>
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
              <Input
                id="total-amount"
                type="number"
                placeholder="0"
                className="bg-background"
                required
              />
            </div>
            <div className="space-y-4 sm:col-span-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-medium text-foreground">
                  납품처 및 수량
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addDeliveryDestination}
                  className="text-xs bg-transparent"
                >
                  + 납품처 추가
                </Button>
              </div>
              <div className="space-y-3">
                {deliveryDestinations.map((dest, index) => (
                  <div key={index} className="flex gap-3">
                    <Input
                      placeholder="납품처명"
                      value={dest.name}
                      onChange={(e) => {
                        const newDests = [...deliveryDestinations];
                        newDests[index].name = e.target.value;
                        setDeliveryDestinations(newDests);
                      }}
                      className="flex-1 bg-background"
                    />
                    <Input
                      placeholder="수량"
                      type="number"
                      value={dest.quantity}
                      onChange={(e) => {
                        const newDests = [...deliveryDestinations];
                        newDests[index].quantity = e.target.value;
                        setDeliveryDestinations(newDests);
                      }}
                      className="w-32 bg-background"
                    />
                    {deliveryDestinations.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeDeliveryDestination(index)}
                        className="text-destructive hover:text-destructive"
                      >
                        삭제
                      </Button>
                    )}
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
          <div className="grid gap-6 sm:grid-cols-3">
            <div className="space-y-3">
              <Label className="text-sm font-medium text-foreground">
                색상
              </Label>
              <RadioGroup defaultValue="medium">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="high" id="color-high" />
                  <Label
                    htmlFor="color-high"
                    className="text-sm font-normal text-foreground cursor-pointer"
                  >
                    상
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="medium" id="color-medium" />
                  <Label
                    htmlFor="color-medium"
                    className="text-sm font-normal text-foreground cursor-pointer"
                  >
                    중
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="low" id="color-low" />
                  <Label
                    htmlFor="color-low"
                    className="text-sm font-normal text-foreground cursor-pointer"
                  >
                    하
                  </Label>
                </div>
              </RadioGroup>
            </div>
            <div className="space-y-3">
              <Label className="text-sm font-medium text-foreground">
                점도
              </Label>
              <RadioGroup defaultValue="medium">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="high" id="viscosity-high" />
                  <Label
                    htmlFor="viscosity-high"
                    className="text-sm font-normal text-foreground cursor-pointer"
                  >
                    상
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="medium" id="viscosity-medium" />
                  <Label
                    htmlFor="viscosity-medium"
                    className="text-sm font-normal text-foreground cursor-pointer"
                  >
                    중
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="low" id="viscosity-low" />
                  <Label
                    htmlFor="viscosity-low"
                    className="text-sm font-normal text-foreground cursor-pointer"
                  >
                    하
                  </Label>
                </div>
              </RadioGroup>
            </div>
            <div className="space-y-3">
              <Label className="text-sm font-medium text-foreground">
                구멍기
              </Label>
              <RadioGroup defaultValue="medium">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="high" id="holes-high" />
                  <Label
                    htmlFor="holes-high"
                    className="text-sm font-normal text-foreground cursor-pointer"
                  >
                    상
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="medium" id="holes-medium" />
                  <Label
                    htmlFor="holes-medium"
                    className="text-sm font-normal text-foreground cursor-pointer"
                  >
                    중
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="low" id="holes-low" />
                  <Label
                    htmlFor="holes-low"
                    className="text-sm font-normal text-foreground cursor-pointer"
                  >
                    하
                  </Label>
                </div>
              </RadioGroup>
            </div>
            <div className="space-y-2 sm:col-span-3">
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
