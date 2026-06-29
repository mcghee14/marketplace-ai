import { ScrollView, Text, View, FlatList, Pressable, TextInput, Alert } from "react-native";
import { useState, useEffect } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { Button, Card, Loader } from "@/components/ui";
import { ProductListItem } from "@/components/product-list-item";
import { useInventoryStore, Product, InventoryFilters } from "@/lib/stores/inventory-store";
import * as Haptics from "expo-haptics";

export default function InventoryScreen() {
  const {
    products,
    filters,
    isLoading,
    error,
    page,
    pageSize,
    totalCount,
    setFilters,
    setPage,
    setLoading,
    setError,
    getFilteredProducts,
    getTotalValue,
    removeProduct,
  } = useInventoryStore();

  const [showFilters, setShowFilters] = useState(false);
  const [searchText, setSearchText] = useState(filters.search || "");
  const [selectedStatus, setSelectedStatus] = useState<string>(filters.status || "all");
  const [sortBy, setSortBy] = useState<string>(filters.sortBy || "created");

  // Mock data for demo
  useEffect(() => {
    // In production, this would fetch from Supabase
    const mockProducts: Product[] = [
      {
        id: "1",
        userId: "user1",
        title: "Vintage Leather Jacket",
        description: "Classic brown leather jacket in excellent condition",
        price: 89.99,
        quantity: 5,
        images: [],
        category: "Clothing",
        sku: "VLJ-001",
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "2",
        userId: "user1",
        title: "Wireless Headphones",
        description: "Bluetooth headphones with noise cancellation",
        price: 129.99,
        quantity: 0,
        images: [],
        category: "Electronics",
        sku: "WHP-002",
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: "3",
        userId: "user1",
        title: "Vintage Desk Lamp",
        description: "Mid-century modern desk lamp",
        price: 45.00,
        quantity: 12,
        images: [],
        category: "Furniture",
        sku: "VDL-003",
        status: "active",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    useInventoryStore.setState({ products: mockProducts });
  }, []);

  const filteredProducts = getFilteredProducts();
  const paginatedProducts = filteredProducts.slice(
    (page - 1) * pageSize,
    page * pageSize
  );
  const totalPages = Math.ceil(filteredProducts.length / pageSize);
  const totalValue = getTotalValue();

  const handleSearch = (text: string) => {
    setSearchText(text);
    setFilters({ search: text });
  };

  const handleStatusFilter = (status: string) => {
    setSelectedStatus(status);
    if (status === "all") {
      setFilters({ status: undefined });
    } else {
      setFilters({ status: status as any });
    }
  };

  const handleSortChange = (sort: string) => {
    setSortBy(sort);
    setFilters({ sortBy: sort as any });
  };

  const handleEdit = (product: Product) => {
    Alert.alert("Edit Product", `Editing: ${product.title}`);
  };

  const handleDelete = (productId: string) => {
    removeProduct(productId);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const handleProductPress = (product: Product) => {
    Alert.alert("Product Details", `${product.title}\n\nPrice: $${product.price}\nStock: ${product.quantity}`);
  };

  return (
    <ScreenContainer className="flex-1">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="p-4">
        <View className="gap-4 pb-8">
          {/* Header */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">Inventory</Text>
            <Text className="text-base text-muted">
              Manage {filteredProducts.length} products
            </Text>
          </View>

          {/* Summary Stats */}
          <View className="grid grid-cols-3 gap-2">
            <Card className="items-center gap-1 p-3">
              <Text className="text-2xl font-bold text-primary">
                {filteredProducts.length}
              </Text>
              <Text className="text-xs text-muted text-center">Products</Text>
            </Card>
            <Card className="items-center gap-1 p-3">
              <Text className="text-2xl font-bold text-success">
                {filteredProducts.reduce((sum, p) => sum + p.quantity, 0)}
              </Text>
              <Text className="text-xs text-muted text-center">Units</Text>
            </Card>
            <Card className="items-center gap-1 p-3">
              <Text className="text-2xl font-bold text-primary">
                ${totalValue.toFixed(0)}
              </Text>
              <Text className="text-xs text-muted text-center">Total Value</Text>
            </Card>
          </View>

          {/* Search Bar */}
          <View className="gap-2">
            <TextInput
              placeholder="Search products..."
              value={searchText}
              onChangeText={handleSearch}
              className="px-4 py-3 rounded-lg bg-surface border border-border text-foreground"
              placeholderTextColor="#999"
            />
          </View>

          {/* Filter Toggle */}
          <Pressable
            onPress={() => {
              setShowFilters(!showFilters);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            {({ pressed }) => (
              <View
                className={`flex-row items-center justify-between px-4 py-2 rounded-lg ${
                  pressed ? "opacity-70" : "opacity-100"
                } ${showFilters ? "bg-primary/10" : "bg-surface border border-border"}`}
              >
                <Text className={showFilters ? "text-primary font-medium" : "text-foreground"}>
                  {showFilters ? "Hide Filters" : "Show Filters"}
                </Text>
                <Text className="text-lg">{showFilters ? "▼" : "▶"}</Text>
              </View>
            )}
          </Pressable>

          {/* Filters */}
          {showFilters && (
            <Card className="gap-3">
              {/* Status Filter */}
              <View className="gap-2">
                <Text className="text-sm font-medium text-foreground">Status</Text>
                <View className="flex-row gap-2 flex-wrap">
                  {["all", "active", "inactive", "archived"].map((status) => (
                    <Pressable
                      key={status}
                      onPress={() => handleStatusFilter(status)}
                    >
                      {({ pressed }) => (
                        <View
                          className={`px-3 py-2 rounded-full ${
                            selectedStatus === status
                              ? "bg-primary"
                              : "bg-surface border border-border"
                          } ${pressed ? "opacity-70" : "opacity-100"}`}
                        >
                          <Text
                            className={
                              selectedStatus === status
                                ? "text-background text-xs font-medium"
                                : "text-foreground text-xs"
                            }
                          >
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </Text>
                        </View>
                      )}
                    </Pressable>
                  ))}
                </View>
              </View>

              {/* Sort By */}
              <View className="gap-2">
                <Text className="text-sm font-medium text-foreground">Sort By</Text>
                <View className="flex-row gap-2 flex-wrap">
                  {["created", "name", "price", "quantity"].map((sort) => (
                    <Pressable
                      key={sort}
                      onPress={() => handleSortChange(sort)}
                    >
                      {({ pressed }) => (
                        <View
                          className={`px-3 py-2 rounded-full ${
                            sortBy === sort
                              ? "bg-primary"
                              : "bg-surface border border-border"
                          } ${pressed ? "opacity-70" : "opacity-100"}`}
                        >
                          <Text
                            className={
                              sortBy === sort
                                ? "text-background text-xs font-medium"
                                : "text-foreground text-xs"
                            }
                          >
                            {sort.charAt(0).toUpperCase() + sort.slice(1)}
                          </Text>
                        </View>
                      )}
                    </Pressable>
                  ))}
                </View>
              </View>
            </Card>
          )}

          {/* Error Message */}
          {error && (
            <Card className="bg-error/10 border border-error">
              <Text className="text-error text-sm">{error}</Text>
            </Card>
          )}

          {/* Products List */}
          {isLoading ? (
            <View className="items-center justify-center py-8">
              <Loader />
            </View>
          ) : filteredProducts.length === 0 ? (
            <Card className="items-center gap-2 py-8">
              <Text className="text-lg font-semibold text-foreground">No products found</Text>
              <Text className="text-sm text-muted text-center">
                Try adjusting your search or filters
              </Text>
            </Card>
          ) : (
            <View className="gap-3">
              {paginatedProducts.map((product) => (
                <ProductListItem
                  key={product.id}
                  product={product}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onPress={handleProductPress}
                />
              ))}
            </View>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <View className="flex-row items-center justify-between gap-2 pt-4 border-t border-border">
              <Pressable
                onPress={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
              >
                {({ pressed }) => (
                  <View
                    className={`px-4 py-2 rounded-lg ${
                      page === 1
                        ? "bg-surface opacity-50"
                        : "bg-primary"
                    } ${pressed ? "opacity-70" : "opacity-100"}`}
                  >
                    <Text
                      className={
                        page === 1 ? "text-muted text-sm" : "text-background text-sm font-medium"
                      }
                    >
                      ← Previous
                    </Text>
                  </View>
                )}
              </Pressable>

              <View className="items-center gap-1">
                <Text className="text-sm font-medium text-foreground">
                  Page {page} of {totalPages}
                </Text>
                <Text className="text-xs text-muted">
                  {(page - 1) * pageSize + 1}–
                  {Math.min(page * pageSize, filteredProducts.length)} of{" "}
                  {filteredProducts.length}
                </Text>
              </View>

              <Pressable
                onPress={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
              >
                {({ pressed }) => (
                  <View
                    className={`px-4 py-2 rounded-lg ${
                      page === totalPages
                        ? "bg-surface opacity-50"
                        : "bg-primary"
                    } ${pressed ? "opacity-70" : "opacity-100"}`}
                  >
                    <Text
                      className={
                        page === totalPages
                          ? "text-muted text-sm"
                          : "text-background text-sm font-medium"
                      }
                    >
                      Next →
                    </Text>
                  </View>
                )}
              </Pressable>
            </View>
          )}

          {/* Add Product Button */}
          <Button
            label="+ Add New Product"
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              Alert.alert("Add Product", "Product creation coming soon!");
            }}
            variant="primary"
          />
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
