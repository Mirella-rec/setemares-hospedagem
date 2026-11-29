"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInAction, signUpAction } from "./actions";

export function LoginForm({ next }: { next?: string }) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [signInState, signIn, signingIn] = useActionState(signInAction, undefined);
  const [signUpState, signUp, signingUp] = useActionState(signUpAction, undefined);

  const isSignUp = mode === "signup";
  const state = isSignUp ? signUpState : signInState;
  const pending = isSignUp ? signingUp : signingIn;

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>{isSignUp ? "Criar conta" : "Entrar"}</CardTitle>
        <CardDescription>
          {isSignUp
            ? "Cadastre-se para fazer e acompanhar suas reservas."
            : "Acesse com seu e-mail e senha."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={isSignUp ? signUp : signIn} className="grid gap-4">
          <input type="hidden" name="next" value={next ?? ""} />
          {isSignUp && (
            <div className="grid gap-1.5">
              <Label htmlFor="full_name">Nome completo</Label>
              <Input id="full_name" name="full_name" autoComplete="name" required />
            </div>
          )}
          <div className="grid gap-1.5">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" name="email" type="email" autoComplete="email" required />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete={isSignUp ? "new-password" : "current-password"}
              minLength={6}
              required
            />
          </div>
          {state?.error && (
            <p role="alert" className="text-sm text-destructive">{state.error}</p>
          )}
          {state?.message && <p className="text-sm">{state.message}</p>}
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Aguarde…" : isSignUp ? "Criar conta" : "Entrar"}
          </Button>
          <Button
            type="button"
            variant="link"
            onClick={() => setMode(isSignUp ? "signin" : "signup")}
          >
            {isSignUp ? "Já tenho conta" : "Não tem conta? Cadastre-se"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
